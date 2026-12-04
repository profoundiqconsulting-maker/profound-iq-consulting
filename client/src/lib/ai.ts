export type LessonContext = {
  courseSlug: string;
  lessonId: string;
  lessonTitle?: string;
  courseTitle?: string;
};

export type ChatMessage = {
  id: number;
  sessionId: number;
  role: "user" | "assistant";
  content: string;
  model?: string;
  promptTokens?: number;
  completionTokens?: number;
  createdAt: string;
};

export type ChatSession = {
  id: number;
  userOpenId: string;
  lessonContext: LessonContext;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ChatHistory = {
  sessionId: number;
  messages: ChatMessage[];
};

export type FeedbackPayload = {
  messageId: number;
  rating: -1 | 1;
  comment?: string;
};

const API_BASE = "/api/v1/chat";

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    },
    credentials: "include",
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(error.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

export async function createChatSession(
  lessonContext: LessonContext,
): Promise<ChatSession> {
  return fetchJson<ChatSession>(`${API_BASE}/sessions`, {
    method: "POST",
    body: JSON.stringify({ lesson_context: lessonContext }),
  });
}

export async function listChatSessions(): Promise<ChatSession[]> {
  return fetchJson<ChatSession[]>(`${API_BASE}/sessions`);
}

export async function getChatHistory(sessionId: number): Promise<ChatHistory> {
  return fetchJson<ChatHistory>(`${API_BASE}/sessions/${sessionId}/messages`);
}

export async function sendChatMessage(
  sessionId: number,
  content: string,
): Promise<ChatMessage> {
  return fetchJson<ChatMessage>(`${API_BASE}/sessions/${sessionId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}

export async function submitFeedback(payload: FeedbackPayload): Promise<{
  id: number;
  messageId: number;
  userOpenId: string;
  rating: number;
  comment?: string;
  createdAt: string;
}> {
  return fetchJson("/api/v1/feedback", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}