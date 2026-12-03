import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import type { LessonContext } from "@/lib/ai";

interface AITutorWidgetProps {
  lessonContext: LessonContext;
  userId?: string;
}

type Msg = { id: number; role: "user" | "assistant"; content: string };

export function AITutorWidget({ lessonContext }: AITutorWidgetProps) {
  const [open, setOpen] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [optimistic, setOptimistic] = useState<Msg[]>([]);
  const endRef = useRef<HTMLDivElement>(null);

  const createSession = trpc.aiTutor.createSession.useMutation();
  const sendMessage = trpc.aiTutor.sendMessage.useMutation();
  const messagesQuery = trpc.aiTutor.listMessages.useQuery(
    { sessionId: sessionId ?? 0 },
    { enabled: sessionId !== null }
  );

  const messages = messagesQuery.data ?? optimistic;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const ensureSession = async () => {
    if (sessionId) return sessionId;
    const res = await createSession.mutateAsync({ lessonContext });
    setSessionId(res.sessionId);
    return res.sessionId;
  };

  const handleSend = async () => {
    const text = input.trim();
    if (!text) return;
    setInput("");
    setLoading(true);
    const tempId = Date.now();
    setOptimistic((prev) => [...prev, { id: tempId, role: "user", content: text }]);
    try {
      const sid = await ensureSession();
      await sendMessage.mutateAsync({ sessionId: sid, message: text });
      await messagesQuery.refetch();
      setOptimistic([]);
    } catch {
      setOptimistic((prev) => [
        ...prev,
        { id: Date.now() + 1, role: "assistant", content: "Sorry, something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-lg transition hover:scale-105"
          aria-label="Open AI Tutor"
        >
          <MessageCircle size={24} />
        </button>
      )}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[520px] w-[360px] flex-col rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-2xl">
          <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
            <div>
              <p className="text-sm font-bold text-[var(--foreground)]">AI Course Tutor</p>
              <p className="text-xs text-[var(--muted-foreground)]">{lessonContext.lessonTitle ?? "Lesson"}</p>
            </div>
            <button onClick={() => setOpen(false)} aria-label="Close">
              <X size={18} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <p className="text-xs text-[var(--muted-foreground)]">
                Ask me anything about this lesson.
              </p>
            )}
            {messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                  m.role === "user"
                    ? "ml-auto bg-[var(--brand)] text-white"
                    : "bg-[var(--muted)] text-[var(--foreground)]"
                }`}
              >
                {m.content}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--muted-foreground)]">
                <Loader2 size={14} className="animate-spin" /> Thinking...
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="flex items-center gap-2 border-t border-[var(--border)] p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Ask a question..."
              className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm"
              disabled={loading}
            />
            <Button size="sm" onClick={handleSend} disabled={loading || !input.trim()}>
              <Send size={14} />
            </Button>
          </div>
        </div>
      )}
    </>
  );
}