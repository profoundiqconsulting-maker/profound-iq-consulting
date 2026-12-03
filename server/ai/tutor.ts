import { ENV } from "../_core/env";
import { invokeLLM } from "../_core/llm";
import { chromaQuery } from "./index";

export type LessonContext = {
  courseSlug: string;
  lessonId: string;
  lessonTitle?: string;
  courseTitle?: string;
};

export async function buildTutorResponse(
  userMessage: string,
  lessonContext: LessonContext,
  history: { role: "user" | "assistant"; content: string }[]
): Promise<{ content: string; model: string; tokens: { prompt: number; completion: number } }> {
  const collection = `${ENV.chromaCollectionPrefix}${lessonContext.courseSlug}`;

  // Retrieve relevant course context via ChromaDB
  let contextChunks: string[] = [];
  try {
    contextChunks = await chromaQuery(collection, userMessage, 4);
  } catch {
    // ChromaDB unavailable — proceed without RAG context
  }

  const contextBlock = contextChunks.length
    ? `\nRelevant course material:\n${contextChunks.join("\n---\n")}`
    : "";

  const systemPrompt = `You are Profound IQ's AI Course Tutor — an expert, encouraging learning coach.
You help learners understand the current lesson deeply, answer their questions, and guide them to apply concepts.

Context:
- Course: ${lessonContext.courseTitle ?? lessonContext.courseSlug}
- Lesson: ${lessonContext.lessonTitle ?? lessonContext.lessonId}
${contextBlock}

Rules:
- Be concise, accurate, and grounded in the course material above.
- If the material doesn't cover a question, say so honestly and suggest where to look.
- Encourage the learner. Use clear language. Avoid jargon without explanation.
- Never fabricate facts or citations.`;

  const messages = [
    { role: "system" as const, content: systemPrompt },
    ...history,
    { role: "user" as const, content: userMessage },
  ];

  const result = await invokeLLM({
    messages,
    model: ENV.chatModel,
  });

  const choice = result.choices[0];
  return {
    content: (typeof choice?.message?.content === "string"
      ? choice.message.content
      : "I couldn't generate a response.") ?? "I couldn't generate a response.",
    model: result.model,
    tokens: {
      prompt: result.usage?.prompt_tokens ?? 0,
      completion: result.usage?.completion_tokens ?? 0,
    },
  };
}