/* Profound IQ — Professional Academy milestones server helpers.
 *
 * Loads stored milestone rows for a user and merges them with the registry
 * to derive sequential availability. Supports custom/user-added milestones.
 */
import { and, eq } from "drizzle-orm";
import { getDb } from "../db";
import {
  professionalMilestones,
  type ProfessionalMilestone,
  type InsertProfessionalMilestone,
} from "../../drizzle/schema";
import {
  mergeProfessionalMilestones,
  customMilestoneDef,
  type MergedProfessionalMilestone,
  PROFESSIONAL_MILESTONES,
} from "../../shared/professionalMilestones";
import { courseCatalog } from "../../shared/courseCatalog";

export async function loadProfessionalMilestones(
  userOpenId: string
): Promise<ProfessionalMilestone[]> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db
    .select()
    .from(professionalMilestones)
    .where(eq(professionalMilestones.userOpenId, userOpenId))
    .orderBy(professionalMilestones.milestone);
}

export async function loadMergedProfessionalMilestones(
  userOpenId: string
): Promise<MergedProfessionalMilestone[]> {
  const rows = await loadProfessionalMilestones(userOpenId);
  const customRows = rows.filter(r => r.isCustom);
  const customDefs = customRows.map(r =>
    customMilestoneDef(
      r.id,
      (r.customCategory as "courses" | "psychometrics" | "consulting") ??
        "courses",
      r.customTitle ?? "Custom milestone",
      r.customTitle ?? "Custom milestone",
      r.customDescription ?? "",
      r.customRoute ?? "#",
      (r.sourceType as "course" | "consulting" | "service") ?? "course",
      r.sourceSlug ?? ""
    )
  );
  return mergeProfessionalMilestones(
    PROFESSIONAL_MILESTONES,
    customDefs,
    rows
  );
}

export async function upsertProfessionalMilestone(
  userOpenId: string,
  milestone: number,
  status: "locked" | "available" | "completed",
  opts?: {
    isCustom?: boolean;
    customTitle?: string;
    customDescription?: string;
    customRoute?: string;
    customCategory?: string;
    sourceType?: string;
    sourceSlug?: string;
  }
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const existing = await db
    .select()
    .from(professionalMilestones)
    .where(
      and(
        eq(professionalMilestones.userOpenId, userOpenId),
        eq(professionalMilestones.milestone, milestone)
      )
    )
    .limit(1);

  const now = new Date();
  const values: Record<string, unknown> = {
    status,
    updatedAt: now,
  };
  if (status === "completed") {
    values.completedAt = now;
  }
  if (opts?.isCustom !== undefined) values.isCustom = opts.isCustom;
  if (opts?.customTitle !== undefined) values.customTitle = opts.customTitle;
  if (opts?.customDescription !== undefined)
    values.customDescription = opts.customDescription;
  if (opts?.customRoute !== undefined) values.customRoute = opts.customRoute;
  if (opts?.customCategory !== undefined)
    values.customCategory = opts.customCategory;
  if (opts?.sourceType !== undefined) values.sourceType = opts.sourceType;
  if (opts?.sourceSlug !== undefined) values.sourceSlug = opts.sourceSlug;

  if (existing.length > 0) {
    await db
      .update(professionalMilestones)
      .set(values)
      .where(
        and(
          eq(professionalMilestones.userOpenId, userOpenId),
          eq(professionalMilestones.milestone, milestone)
        )
      );
  } else {
    await db.insert(professionalMilestones).values({
      userOpenId,
      milestone,
      ...values,
      createdAt: now,
    });
  }
}

export async function addCustomMilestone(
  userOpenId: string,
  input: {
    category: "courses" | "psychometrics" | "consulting";
    title: string;
    shortLabel?: string;
    description: string;
    route: string;
    sourceType: "course" | "consulting" | "service";
    sourceSlug: string;
  }
): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  // Find the next available negative id for custom milestones
  const existing = await db
    .select()
    .from(professionalMilestones)
    .where(eq(professionalMilestones.userOpenId, userOpenId))
    .orderBy(professionalMilestones.milestone);

  const maxCustomId = existing.reduce(
    (max, r) => (r.milestone < 0 && r.milestone < max ? r.milestone : max),
    0
  );
  const newId = maxCustomId - 1;

  const now = new Date();
  await db.insert(professionalMilestones).values({
    userOpenId,
    milestone: newId,
    status: "available",
    isCustom: true,
    customTitle: input.title,
    customDescription: input.description,
    customRoute: input.route,
    customCategory: input.category,
    sourceType: input.sourceType,
    sourceSlug: input.sourceSlug,
    createdAt: now,
    updatedAt: now,
  });

  return newId;
}

export async function removeCustomMilestone(
  userOpenId: string,
  milestone: number
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  await db
    .delete(professionalMilestones)
    .where(
      and(
        eq(professionalMilestones.userOpenId, userOpenId),
        eq(professionalMilestones.milestone, milestone),
        eq(professionalMilestones.isCustom, true)
      )
    );
}

export async function initializeProfessionalMilestones(
  userOpenId: string
): Promise<void> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  // Check if any milestones already exist for this user
  const existing = await db
    .select()
    .from(professionalMilestones)
    .where(eq(professionalMilestones.userOpenId, userOpenId))
    .limit(1);

  if (existing.length > 0) return;

  const now = new Date();
  const rows = PROFESSIONAL_MILESTONES.map(def => ({
    userOpenId,
    milestone: def.id,
    status: def.autoUnlock ? "available" : "locked",
    createdAt: now,
    updatedAt: now,
  }));

  await db.insert(professionalMilestones).values(rows);
}
