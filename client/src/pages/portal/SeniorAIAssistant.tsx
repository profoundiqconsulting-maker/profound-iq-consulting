/* Profound IQ — Senior Portal AI Assistant */
import { useState } from "react";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Volume2, Type, MessageCircle, Send, Loader2 } from "lucide-react";

export default function SeniorAIAssistant() {
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([
    { role: "assistant", text: "Hello! I'm your Profound IQ career guide. Ask me about subjects, universities, or career paths." },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [simplified, setSimplified] = useState(false);

  const send = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setMessages(m => [...m, { role: "user", text: userMsg }]);
    setInput("");
    setLoading(true);
    // Simulated AI response (integrate with trpc.aiTutor in production)
    setTimeout(() => {
      setMessages(m => [...m, {
        role: "assistant",
        text: simplified
          ? "Here is a simple answer: " + userMsg.slice(0, 60) + "..."
          : "Based on your question about '" + userMsg + "', I recommend exploring the Subject Matcher and University Match tools. Complete your psychometric assessment for personalised recommendations.",
      }]);
      setLoading(false);
    }, 800);
  };

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-KE";
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteNavigation variant="public" />
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <h1 className="text-3xl font-bold text-[#16243d]">🤖 AI Career Assistant</h1>
        <p className="mt-2 text-[#4a566a]">Ask about subjects, universities, careers, and your assessment results.</p>

        {/* Accessibility toolbar */}
        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setLargeText(v => !v)}>
            <Type className="mr-1 h-4 w-4" /> {largeText ? "Normal Text" : "Large Text"}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSimplified(v => !v)}>
            {simplified ? "Full Detail" : "Simplify"}
          </Button>
        </div>

        <Card className={"mt-4 p-4 " + (largeText ? "text-lg" : "")}>
          <div className="h-80 overflow-y-auto space-y-3">
            {messages.map((m, i) => (
              <div key={i} className={"flex " + (m.role === "user" ? "justify-end" : "justify-start")}>
                <div className={"max-w-[80%] rounded-lg px-3 py-2 text-sm " +
                  (m.role === "user" ? "bg-[#c9a34e] text-[#16243d]" : "bg-[#f7f3e8] text-[#16243d]")}>
                  {m.text}
                  {m.role === "assistant" && (
                    <button onClick={() => speak(m.text)} className="ml-2 inline-flex" aria-label="Read aloud">
                      <Volume2 className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
            {loading && <Loader2 className="h-5 w-5 animate-spin text-[#c9a34e]" />}
          </div>
          <div className="mt-3 flex gap-2">
            <Input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
              placeholder="Ask a question..."
              aria-label="Chat input"
            />
            <Button onClick={send} disabled={loading} aria-label="Send message">
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </Card>

        <p className="mt-3 text-xs text-[#4a566a]">
          AI responses are guidance only. Verify programme details with official institution sources.
        </p>
      </main>
    </div>
  );
}

