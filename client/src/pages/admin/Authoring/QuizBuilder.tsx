"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  Button,
} from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { z } from "zod";

const quizSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required"),
  options: z.array(z.string()).min(2, "Add at least 2 options").max(6),
  correctOption: z.number().int().min(0),
  explanation: z.string().optional(),
  format: z.enum(["mcq", "true_false"]).default("mcq"),
  position: z.number().int().min(0).default(0),
});

interface QuizBuilderProps {
  lessonId: number;
  onSave: () => void;
}

export default function QuizBuilder({
  lessonId,
  onSave,
}: QuizBuilderProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState(["", "", ""]);
  const [correctOption, setCorrectOption] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [format, setFormat] = useState("mcq");
  const [position, setPosition] = useState(0);
  const [saving, setSaving] = useState(false);

  const create = trpc.content.quizzesCreate.useMutation({
    onSuccess: () => {
      setSaving(false);
      setOpen(false);
      onSave();
      toast.success("Quiz added");
    },
    onError: err => {
      setSaving(false);
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = quizSchema.safeParse({
      prompt,
      options: options.filter(Boolean),
      correctOption,
      explanation: explanation || undefined,
      format,
      position,
    });
    if (!parsed.success) return;
    setSaving(true);
    create.mutate({ lessonId, ...parsed.data });
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Plus size={16} /> Add quiz
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>Add quiz</DialogHeader>
          <form onSubmit={handleSubmit}>
            <DialogContent>
              <div className="grid gap-4 p-4">
                <div>
                  <Label>Prompt</Label>
                  <Input value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>
                <div className="col-span-2">
                  <Label>Options (one per line)</Label>
                  <Textarea
                    value={options.join("\n")}
                    onChange={e => setOptions(e.target.value.split("\n"))}
                  />
                </div>
                <div>
                  <Label>Correct option index</Label>
                  <Input
                    type="number"
                    value={correctOption}
                    onChange={e => setCorrectOption(Number(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <Label>Format</Label>
                  <Input value={format} onChange={e => setFormat(e.target.value as any)} />
                </div>
                <div className="col-span-2">
                  <Label>Explanation (optional)</Label>
                  <Input value={explanation} onChange={e => setExplanation(e.target.value)} />
                </div>
                <div>
                  <Label>Position</Label>
                  <Input type="number" value={position} onChange={e => setPosition(Number(e.target.value) || 0)} />
                </div>
              </div>
            </DialogContent>
            <DialogFooter>
              <Button type="button" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Adding…" : "Add quiz"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
