"use client";

import { useState } from "react";
import { Mic, MicOff, Loader2, Volume2, VolumeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

interface VoiceTutorProps {
  lessonContext?: {
    courseSlug: string;
    lessonId: string;
    lessonTitle?: string;
    courseTitle?: string;
  };
}

export function VoiceTutor({ lessonContext }: VoiceTutorProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");

  const handleStartListening = () => {
    setIsListening(true);
    setIsSpeaking(false);
    // TODO: Implement Web Speech API integration
  };

  const handleStopListening = () => {
    setIsListening(false);
    // TODO: Implement stop and send to AI
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Voice Tutor (Coming Soon)</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        <div className="flex flex-col items-center justify-center py-8">
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 transition-colors duration-300 ${
            isListening
              ? "bg-[#ef4444]/20 text-[#ef4444] animate-pulse"
              : isSpeaking
                ? "bg-[#3b82f6]/20 text-[#3b82f6]"
                : "bg-[var(--muted)]/20 text-[var(--muted-foreground)]"
          }`}>
            {isListening ? (
              <MicOff className="h-8 w-8" />
            ) : isSpeaking ? (
              <Volume2 className="h-8 w-8" />
            ) : (
              <Mic className="h-8 w-8" />
            )}
          </div>
          <p className="text-sm font-medium text-[var(--foreground)] mb-1">
            {isListening ? "Listening..." : isSpeaking ? "Speaking..." : "Tap to speak"}
          </p>
          <p className="text-xs text-[var(--muted-foreground)]">
            Voice Tutor is a future module. Audio streaming interface not yet implemented.
          </p>
        </div>

        <Separator />

        <div className="space-y-2">
          <p className="text-xs text-[var(--muted-foreground)]">Transcript</p>
          <div className="p-3 rounded border border-[var(--border)] bg-[var(--muted)]/20 text-xs">
            {transcript || "No transcript yet"}
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-[var(--muted-foreground)]">AI Response</p>
          <div className="p-3 rounded border border-[var(--border)] bg-[var(--card)] text-xs">
            {response || "No response yet"}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant={isListening ? "outline" : "outline"}
            onClick={isListening ? handleStopListening : handleStartListening}
            disabled={isSpeaking}
          >
            {isListening ? <MicOff className="mr-2 h-4 w-4" /> : <Mic className="mr-2 h-4 w-4" />}
            {isListening ? "Stop" : "Start Voice"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
