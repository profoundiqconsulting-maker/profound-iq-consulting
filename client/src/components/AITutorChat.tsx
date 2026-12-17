"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  ThumbsUp,
  ThumbsDown,
  Copy,
  BookOpen,
  ShieldCheck,
  AlertTriangle,
  Bot,
  Activity,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { TutorModeSelector, loadTutorModes } from "./TutorModeSelector";
import type { TutorMode } from "@/lib/ai";
import {
  createPersonalTutorSession,
  sendPersonalTutorMessage,
  getPersonalTutorMessageHistory,
  submitPersonalTutorFeedback,
  type TutorSessionResponse,
  type TutorMessageResponse,
  type TutorMessageSend,
} from "@/lib/ai";

interface AITutorChatProps {
  lessonContext: {
    courseSlug: string;
    lessonId: string;
    lessonTitle?: string;
    courseTitle?: string;
    frameworkType?: string;
    educationLevelId?: number;
    learningAreaId?: number;
    strandId?: number;
    subStrandId?: number;
    institutionId?: number;
  };
  userId?: string;
  className?: string;
}

export function AITutorChat({
  lessonContext,
  userId,
  className,
}: AITutorChatProps) {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);
  const [currentMode, setCurrentMode] = useState("explain_concept");
  const [modes, setModes] = useState<TutorMode[]>([]);
  const [feedbackPending, setFeedbackPending] = useState<Set<number>>(new Set());
  const endRef = useRef<HTMLDivElement>(null);

  // Load modes on mount
  useEffect(() => {
    loadTutorModes().then((m) => setModes(m));
  }, []);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const loadMessages = async (sid: number) => {
    try {
      const history = await getPersonalTutorMessageHistory(sid);
      setMessages(history.messages);
    } catch {
      setMessages([]);
    }
  };

  const ensureSession = async () => {
    if (sessionId) return sessionId;
    try {
      const res = await createPersonalTutorSession({
        courseSlug: lessonContext.courseSlug,
        lessonId: lessonContext.lessonId,
        lessonTitle: lessonContext.lessonTitle,
        courseTitle: lessonContext.courseTitle,
        mode: currentMode,
        frameworkType: lessonContext.frameworkType,
        educationLevelId: lessonContext.educationLevelId,
        learningAreaId: lessonContext.learningAreaId,
        strandId: lessonContext.strandId,
        subStrandId: lessonContext.subStrandId,
        institutionId: lessonContext.institutionId,
      });
      setSessionId(res.sessionId);
      await loadMessages(res.sessionId);
      return res.sessionId;
    } catch {
      throw new Error("Failed to create tutoring session");
    }
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setLoading(true);

    try {
      const sid = await ensureSession();

      // Add user message immediately
      const userMsg: any = {
        id: Date.now(),
        sessionId: sid,
        role: "user",
        content: text,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);

      const res = await sendPersonalTutorMessage(sid, { content: text, mode: currentMode });

      const assistantMsg: any = {
        id: res.messageId,
        sessionId: sid,
        role: "assistant",
        content: res.content,
        model: res.model,
        createdAt: res.createdAt,
        sources: res.sources,
        validation: res.validation,
        adaptation: res.adaptation,
      };
      setMessages((prev) => [...prev, assistantMsg]);

      // Generate suggested follow-up prompts
      setSuggestedPrompts([
        "Can you explain this with an example?",
        "What are the key points I should remember?",
        "Give me a practice question on this topic.",
        "How does this relate to what I learned before?",
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          sessionId: sessionId || 0,
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedback = async (messageId: number, rating: number) => {
    setFeedbackPending((prev) => new Set([...prev, messageId]));
    try {
      await submitPersonalTutorFeedback(messageId, rating);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, userFeedback: rating } : m
        ),
      );
    } catch {
      // Silent fail - feedback is non-critical
    } finally {
      setFeedbackPending((prev) => {
        const next = new Set(prev);
        next.delete(messageId);
        return next;
      });
    }
  };

  const renderMessage = (m: any) => {
    const isUser = m.role === "user";
    const isAssistant = m.role === "assistant";

    return (
      <div
        key={m.id}
        className={`flex flex-col gap-1 mb-3 ${isUser ? "ml-auto" : ""}`}
      >
        {isAssistant && (
          <div className="flex items-center gap-1">
            <Bot className="h-3 w-3 text-[var(--muted-foreground)]" />
            <span className="text-[10px] text-[var(--muted-foreground)] font-medium">
              AI Course Tutor
            </span>
            {m.model && (
              <span className="text-[10px] text-[var(--muted-foreground)]">
                • {m.model}
              </span>
            )}
          </div>
        )}
        <div
          className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
            isUser
              ? "ml-auto bg-[var(--brand)] text-white rounded-tr-none"
              : "bg-[var(--muted)] text-[var(--foreground)] rounded-bl-none"
          }`}
        >
          {m.content}
        </div>
        {isAssistant && m.validation && (
          <div className="flex items-center justify-between mt-1 px-4">
            <Badge
              variant={
                m.validation.overall_result === "passed"
                  ? "default"
                  : m.validation.overall_result === "warning"
                  ? "secondary"
                  : "destructive"
              }
              className="text-[10px] px-2 py-1"
            >
              {m.validation.hallucination_risk?.toUpperCase() || "UNKNOWN"} RISK
            </Badge>
            <span className="text-[10px] text-[var(--muted-foreground)]">
              {m.validation.confidence_score}% confidence
            </span>
          </div>
        )}
        {isAssistant && (
          <div className="flex items-center gap-2 mt-1 px-4 pb-1">
            {m.sources && m.sources.length > 0 && (
              <details className="text-[10px]">
                <summary className="cursor-pointer text-[var(--muted-foreground)] hover:text-[var(--foreground)]">
                  📚 Sources ({m.sources.length})
                </summary>
                <div className="mt-1 space-y-1">
                  {m.sources.map((s: any, i: number) => (
                    <div key={i} className="flex items-start gap-1">
                      <span className="text-[9px] font-medium text-[var(--foreground)]">
                        {i + 1}.
                      </span>
                      <span className="text-[9px] text-[var(--muted-foreground)]">
                        {s.source_name}{s.framework_type ? ` (${s.framework_type})` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}
            <div className="flex items-center gap-1">
              <button
                onClick={() => handleFeedback(m.id, 1)}
                disabled={feedbackPending.has(m.id)}
                className="flex items-center gap-1 p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
                title="Helpful"
              >
                <ThumbsUp className={`h-3 w-3 ${m.userFeedback === 1 ? "text-[var(--brand)]" : "text-[var(--muted-foreground)]"}`} />
              </button>
              <button
                onClick={() => handleFeedback(m.id, -1)}
                disabled={feedbackPending.has(m.id)}
                className="flex items-center gap-1 p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
                title="Not helpful"
              >
                <ThumbsDown className={`h-3 w-3 ${m.userFeedback === -1 ? "text-[var(--brand)]" : "text-[var(--muted-foreground)]"}`} />
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(m.content);
                }}
                className="flex items-center gap-1 p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
                title="Copy"
              >
                <Copy className="h-3 w-3 text-[var(--muted-foreground)]" />
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!open) {
    return null;
  }

  return (
    <div className={className}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 bg-[var(--card)]">
          <div className="flex items-center gap-3">
            <Bot className="h-5 w-5 text-[var(--brand)]" />
            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)]">
                AI Personal Tutor
              </h3>
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {lessonContext.lessonTitle || "General Tutoring"}
              </p>
            </div>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="p-3">
          <TutorModeSelector
            onModeSelect={setCurrentMode}
            currentMode={currentMode}
            className="w-full"
          />
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="h-10 w-10 text-[var(--muted-foreground)] mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Start a conversation with your AI tutor
              </p>
            </div>
          )}
          {messages.map(renderMessage)}
          {loading && (
            <div className="flex items-center gap-2 p-2 text-[var(--muted-foreground)]">
              <Loader2 size={14} className="animate-spin" />
              <span>Tutor is thinking...</span>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggested Prompts */}
        {suggestedPrompts.length > 0 && messages.length > 0 && (
          <div className="p-3 border-t border-[var(--border)]/50">
            <p className="text-[10px] font-medium text-[var(--muted-foreground)] mb-2">
              Suggested follow-ups
            </p>
            <div className="flex flex-wrap gap-1">
              {suggestedPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setInput(prompt);
                  }}
                  className="text-[10px] px-2 py-1.5 rounded-[6px] border border-[var(--border)]/50 bg-[var(--muted)]/20 text-[var(--muted-foreground)] hover:bg-[var(--brand)]/10 hover:text-[var(--brand)] transition"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-[var(--border)] p-3 bg-[var(--card)]">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask your tutor anything..."
              className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              disabled={loading}
            />
            <Button
              size="sm"
              onClick={handleSend}
              disabled={loading || !input.trim()}
              className="px-3"
            >
              <Send size={14} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
