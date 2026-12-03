import { z } from "zod";
import { router, protectedProcedure } from "../_core/trpc";
import { getDb } from "../db";
import {
  aiChatSessions,
  aiChatMessages,
  type AiChatMessage,
} from "../../drizzle/schema";
import { eq, asc } from "drizzle-orm";
import { buildTutorResponse, type LessonContext } from "./tutor";

const lessonContextSchema = z.object({
  courseSlug: z.string().min(1),
  lessonId: z.string().min(1),
  lessonTitle: z.string().optional(),
  courseTitle: z.string().optional(),
});

export const aiTutorRouter = router({
  createSession: protectedProcedure
    .input(z.object({ lessonContext: lessonContextSchema }))
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const [inserted] = await db
        .insert(aiChatSessions)
        .values({
          userOpenId: ctx.user.openId,
          lessonContext: input.lessonContext,
          title: input.lessonContext.lessonTitle ?? "New conversation",
        })
        .$returningId();
      return { sessionId: inserted.id };
    }),

  listMessages: protectedProcedure
    .input(z.object({ sessionId: z.number() }))
    .query(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const rows = await db
        .select()
        .from(aiChatMessages)
        .where(eq(aiChatMessages.sessionId, input.sessionId))
        .orderBy(asc(aiChatMessages.createdAt));
      // ownership check
      const session = await db
        .select()
        .from(aiChatSessions)
        .where(eq(aiChatSessions.id, input.sessionId))
        .limit(1);
      if (!session[0] || session[0].userOpenId !== ctx.user.openId) {
        throw new Error("Forbidden");
      }
      return rows as AiChatMessage[];
    }),

  sendMessage: protectedProcedure
    .input(
      z.object({
        sessionId: z.number(),
        message: z.string().min(1).max(4000),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = await getDb();
      if (!db) throw new Error("Database unavailable");
      const sessionRows = await db
        .select()
        .from(aiChatSessions)
        .where(eq(aiChatSessions.id, input.sessionId))
        .limit(1);
      const session = sessionRows[0];
      if (!session || session.userOpenId !== ctx.user.openId) {
        throw new Error("Forbidden");
      }
      const lessonContext = session.lessonContext as LessonContext;

      // Persist user message
      await db.insert(aiChatMessages).values({
        sessionId: input.sessionId,
        role: "user",
        content: input.message,
      });

      // Load history
      const historyRows = await db
        .select()
        .from(aiChatMessages)
        .where(eq(aiChatMessages.sessionId, input.sessionId))
        .orderBy(asc(aiChatMessages.createdAt));
      const history = historyRows
        .filter((m) => m.role !== "user" || m.content !== input.message)
        .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

      const { content, model, tokens } = await buildTutorResponse(
        input.message,
        lessonContext,
        history.slice(-10)
      );

      const [inserted] = await db
        .insert(aiChatMessages)
        .values({
          sessionId: input.sessionId,
          role: "assistant",
          content,
          model,
          promptTokens: tokens.prompt,
          completionTokens: tokens.completion,
        })
        .$returningId();

      return { messageId: inserted.id, content, model };
    }),
});