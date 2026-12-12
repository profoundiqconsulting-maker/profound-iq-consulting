/**
 * DB-backed integration coverage for user_portals enrollment helpers.
 * Skipped unless AUTH_INTEGRATION_TEST=1 (requires DATABASE_URL pointing
 * at a disposable database with migrations applied). Exercises the same
 * helpers used by auth.register / auth.me / auth.login:
 * enroll -> read back -> idempotent re-enroll -> cleanup.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { randomUUID } from "node:crypto";
import { sql } from "drizzle-orm";
import { enrollUserPortal, getDb, getUserPortals } from "../../server/db";

const enabled = process.env.AUTH_INTEGRATION_TEST === "1";
const openId = `test_${randomUUID()}`;

describe.skipIf(!enabled)("user_portals enrollment (integration)", () => {
  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database is not available");
  });

  afterAll(async () => {
    const db = await getDb();
    if (!db) return;
    await db.execute(
      sql`DELETE FROM user_portals WHERE userOpenId = ${openId}`
    );
  });

  it("enrolls, reads back, and is idempotent across portals", async () => {
    const acceptedAt = new Date();
    await enrollUserPortal({ openId, portal: "senior", acceptedAt });
    const portals = await getUserPortals(openId);
    expect(portals).toHaveLength(1);
    expect(portals[0].portal).toBe("senior");
    expect(portals[0].role).toBe("learner");
    expect(portals[0].acceptedAt).not.toBeNull();

    // Re-enrolling (sign-in again) must not duplicate or lose the row.
    await enrollUserPortal({ openId, portal: "senior", acceptedAt });
    await enrollUserPortal({ openId, portal: "professional", role: "learner" });
    const after = await getUserPortals(openId);
    expect(after.map(entry => entry.portal).sort()).toEqual([
      "senior",
      "professional",
    ]);
  });
});
