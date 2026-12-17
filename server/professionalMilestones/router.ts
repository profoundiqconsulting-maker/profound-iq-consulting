/* Profound IQ — Professional Academy milestones tRPC router. */
import { z } from "zod";
import { router, protectedProcedure } from "../_core/trpc";
import {
  loadMergedProfessionalMilestones,
  upsertProfessionalMilestone,
  initializeProfessionalMilestones,
  addCustomMilestone,
  removeCustomMilestone,
} from "./index";
import {
  getNextProfessionalMilestone,
  professionalMilestoneStatusLabel,
  type MergedProfessionalMilestone,
} from "../../shared/professionalMilestones";

export const professionalMilestonesRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    const merged = await loadMergedProfessionalMilestones(ctx.user.openId);
    const next = getNextProfessionalMilestone(merged);
    const completedCount = merged.filter(
      m => m.status === "completed"
    ).length;
    return {
      milestones: merged,
      nextAvailable: next?.id ?? null,
      completedCount,
      totalMilestones: merged.length,
      progressPct:
        merged.length > 0
          ? Math.round((completedCount / merged.length) * 100)
          : 0,
    };
  }),

  initialize: protectedProcedure.mutation(async ({ ctx }) => {
    await initializeProfessionalMilestones(ctx.user.openId);
    const merged = await loadMergedProfessionalMilestones(ctx.user.openId);
    const next = getNextProfessionalMilestone(merged);
    const completedCount = merged.filter(
      m => m.status === "completed"
    ).length;
    return {
      milestones: merged,
      nextAvailable: next?.id ?? null,
      completedCount,
      totalMilestones: merged.length,
      progressPct:
        merged.length > 0
          ? Math.round((completedCount / merged.length) * 100)
          : 0,
    };
  }),

  complete: protectedProcedure
    .input(
      z.object({
        milestone: z.number().int(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const merged = await loadMergedProfessionalMilestones(ctx.user.openId);
      const milestone = merged.find(m => m.id === input.milestone);
      if (!milestone) {
        throw new Error("Milestone not found");
      }
      if (milestone.status !== "available") {
        throw new Error("Milestone is not available for completion");
      }

      await upsertProfessionalMilestone(
        ctx.user.openId,
        input.milestone,
        "completed"
      );

      const updated = await loadMergedProfessionalMilestones(ctx.user.openId);
      const next = getNextProfessionalMilestone(updated);
      const completedCount = updated.filter(m => m.status === "completed")
        .length;

      return {
        completed: true,
        milestone: input.milestone,
        nextAvailable: next?.id ?? null,
        completedCount,
        totalMilestones: updated.length,
        progressPct:
          updated.length > 0
            ? Math.round((completedCount / updated.length) * 100)
            : 0,
      };
    }),

  addCustom: protectedProcedure
    .input(
      z.object({
        category: z.enum(["courses", "psychometrics", "consulting"]),
        title: z.string().min(1).max(200),
        shortLabel: z.string().min(1).max(60).optional(),
        description: z.string().min(1).max(1000),
        route: z.string().min(1).max(300),
        sourceType: z.enum(["course", "consulting", "service"]),
        sourceSlug: z.string().min(1).max(200),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const milestone = await addCustomMilestone(ctx.user.openId, input);
      const merged = await loadMergedProfessionalMilestones(ctx.user.openId);
      const next = getNextProfessionalMilestone(merged);
      const completedCount = merged.filter(
        m => m.status === "completed"
      ).length;
      return {
        milestone,
        milestones: merged,
        nextAvailable: next?.id ?? null,
        completedCount,
        totalMilestones: merged.length,
        progressPct:
          merged.length > 0
            ? Math.round((completedCount / merged.length) * 100)
            : 0,
      };
    }),

  removeCustom: protectedProcedure
    .input(
      z.object({
        milestone: z.number().int().negative(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await removeCustomMilestone(ctx.user.openId, input.milestone);
      const merged = await loadMergedProfessionalMilestones(ctx.user.openId);
      const next = getNextProfessionalMilestone(merged);
      const completedCount = merged.filter(
        m => m.status === "completed"
      ).length;
      return {
        removed: true,
        milestone: input.milestone,
        milestones: merged,
        nextAvailable: next?.id ?? null,
        completedCount,
        totalMilestones: merged.length,
        progressPct:
          merged.length > 0
            ? Math.round((completedCount / merged.length) * 100)
            : 0,
      };
    }),
});

export type ProfessionalMilestonesRouter = typeof professionalMilestonesRouter;
