/**
 * Backfill `user_portals` enrollments for existing users.
 *
 * Source of truth, in order:
 * 1. A legacy `users.portal` column value, when that column still exists
 *    and holds a known portal slug.
 * 2. `--portal=<slug>`: enrolls every user that has no portal enrollment
 *    yet into that portal (deliberate operator choice, never automatic).
 *
 * Users with neither stay unenrolled; they still sign in and land on the
 * portal index (`/portal`) until they pick a portal at registration or an
 * operator enrolls them. Safe to re-run: inserts use INSERT IGNORE on the
 * (userOpenId, portalSlug) unique key and never delete rows.
 *
 * Usage:
 *   npx tsx scripts/backfill-user-portals.ts                        # dry run
 *   npx tsx scripts/backfill-user-portals.ts --apply               # legacy column only
 *   npx tsx scripts/backfill-user-portals.ts --apply --portal=senior
 */
import "dotenv/config";
import { sql } from "drizzle-orm";
import { getDb } from "../server/db";
import { users } from "../drizzle/schema";
import { isPortalSlug } from "../shared/authPortal";

const APPLY = process.argv.includes("--apply");
const portalArg = process.argv
  .find(arg => arg.startsWith("--portal="))
  ?.slice("--portal=".length);

async function main() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  if (portalArg && !isPortalSlug(portalArg))
    throw new Error(`Unknown portal slug: ${portalArg}`);

  const columns = (await db.execute(sql`
    SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'portal'
  `)) as unknown as [Array<{ COLUMN_NAME: string }>];
  const hasLegacyPortalColumn = columns[0].length > 0;

  let legacyRows: Array<{ openId: string; portal: string | null }> = [];
  if (hasLegacyPortalColumn) {
    const result = (await db.execute(
      sql`SELECT openId, portal FROM users WHERE portal IS NOT NULL AND portal <> ''`
    )) as unknown as [typeof legacyRows];
    legacyRows = result[0];
  }

  const allUsers = await db
    .select({ openId: users.openId })
    .from(users);
  const existing = (await db.execute(
    sql`SELECT userOpenId, portalSlug FROM user_portals`
  )) as unknown as [Array<{ userOpenId: string; portalSlug: string }>];
  const enrolled = new Set(
    existing[0].map(row => `${row.userOpenId}::${row.portalSlug}`)
  );
  const usersWithAny = new Set(existing[0].map(row => row.userOpenId));

  const plan: Array<{ openId: string; portal: string; source: string }> = [];
  for (const row of legacyRows) {
    if (isPortalSlug(row.portal) && !enrolled.has(`${row.openId}::${row.portal}`)) {
      plan.push({ openId: row.openId, portal: row.portal, source: "legacy users.portal" });
    }
  }
  if (portalArg) {
    for (const user of allUsers) {
      if (!usersWithAny.has(user.openId)) {
        plan.push({ openId: user.openId, portal: portalArg, source: "--portal default" });
      }
    }
  }

  console.log(
    JSON.stringify(
      {
        mode: APPLY ? "apply" : "dry-run",
        users: allUsers.length,
        legacyPortalColumn: hasLegacyPortalColumn,
        legacyRows: legacyRows.length,
        existingEnrollments: existing[0].length,
        plannedInserts: plan.length,
        plan: plan.slice(0, 20),
      },
      null,
      2
    )
  );

  if (!APPLY) return;

  for (const item of plan) {
    await db.execute(sql`
      INSERT IGNORE INTO user_portals (userOpenId, portalSlug, role, acceptedAt)
      VALUES (${item.openId}, ${item.portal}, 'learner', NOW())
    `);
  }
  const after = (await db.execute(
    sql`SELECT COUNT(*) AS count FROM user_portals`
  )) as unknown as [Array<{ count: number }>];
  console.log(JSON.stringify({ userPortalsAfter: Number(after[0][0].count) }));
}

main()
  .then(() => process.exit(0))
  .catch(error => {
    console.error(error);
    process.exit(1);
  });
