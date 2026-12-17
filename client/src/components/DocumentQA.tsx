"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  MessageCircle,
  X,
  Send,
  Loader2,
  FileText,
  ShieldCheck,
  Copy,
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
import {
  askDocumentQuestion,
  type DocumentQuestionRequest,
  type DocumentQuestionResponse,
} from "@/lib/ai";

interface DocumentQAProps {
  documentId: number;
  documentName: string;
  documentType?: string;
  userId?: string;
  className?: string;
}

export function DocumentQA({
  documentId,
  documentName,
  documentType,
  userId,
  className,
}: DocumentQAProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleAsk = async () => {
    const question = input.trim();
    if (!question) return;
    setInput("");
    setLoading(true);

    const userMsg: any = {
      id: Date.now(),
      role: "user",
      content: question,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      const res = await askDocumentQuestion({
        documentId: documentId,
        question: question,
        nResults: 5,
        similarityThreshold: 0.6,
      });

      const assistantMsg: any = {
        id: res.documentId,
        sessionId: documentId,
        role: "assistant",
        content: res.answer,
        model: res.model,
        createdAt: res.createdAt,
        sources: res.sources,
        validation: res.validation,
      };
      setMessages((prev) => [...prev, assistantMsg]);
      setCurrentQuestion(res.question);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now(),
          role: "assistant",
          content:
            "Sorry, something went wrong. Please try again.",
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const renderSource = (source: any, index: number) => (
    <div key={index} className="flex items-start gap-1 mb-1">
      <span className="text-[9px] font-medium text-[var(--brand)]">
        [{index + 1}]
      </span>
      <div className="flex-1">
        <p className="text-[9px] font-medium text-[var(--foreground)]">
          {source.source_name}
        </p>
        <p className="text-[8px] text-[var(--muted-foreground)]">
          {source.source_citation || "Unknown source"}
        </p>
        <p className="text-[9px] text-[var(--muted-foreground)] mt-1">
          {source.content?.slice(0, 200)}...
        </p>
      </div>
    </div>
  );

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
            <FileText className="h-3 w-3 text-[var(--muted-foreground)]" />
            <span className="text-[10px] text-[var(--muted-foreground)] font-medium">
              Document Tutor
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
          <div className="flex items-center justify-between mt-1 px-3">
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
        {isAssistant && m.sources && m.sources.length > 0 && (
          <div className="mt-2 pt-2 border-t border-[var(--border)]/50 px-3">
            <p className="text-[10px] font-bold text-[var(--muted-foreground)] mb-1">
              Sources
            </p>
            <div className="space-y-1">
              {m.sources.map((source: any, index: number) =>
                renderSource(source, index)
              )}
            </div>
          </div>
        )}
        {isAssistant && (
          <div className="mt-2 flex items-center gap-2 px-3 pb-1">
            <button
              onClick={() => {
                navigator.clipboard.writeText(m.content);
              }}
              className="flex items-center gap-1 p-1.5 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition text-[var(--muted-foreground)]"
              title="Copy"
            >
              <Copy className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    );
  };

  if (!open) return null;

  return (
    <div className={className}>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3 bg-[var(--card)]">
          <div className="flex items-center gap-3">
            <FileText className="h-5 w-5 text-[var(--brand)]" />
            <div>
              <h3 className="text-sm font-bold text-[var(--foreground)]">
                Document Tutor
              </h3>
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {documentName}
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

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <Activity className="h-10 w-10 text-[var(--muted-foreground)] mb-2" />
              <p className="text-sm text-[var(--muted-foreground)]">
                Ask a question about this document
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

        {/* Input Area */}
        <div className="border-t border-[var(--border)] p-3 bg-[var(--card)]">
          <div className="flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAsk()}
              placeholder="Ask a question about this document..."
              className="flex-1 rounded-lg border border-[var(--border)] bg-transparent px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
              disabled={loading}
            />
            <Button
              size="sm"
              onClick={handleAsk}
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
