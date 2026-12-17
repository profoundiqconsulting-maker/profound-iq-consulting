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

const exerciseSchema = z.object({
  kind: z.enum(["sequence", "cloze", "match", "judge", "flashcards"]),
  prompt: z.string().trim().min(1, "Prompt is required"),
  items: z.array(z.string()).default([]),
  options: z.array(z.string()).default([]),
  answer: z.string().optional(),
  position: z.number().int().min(0).default(0),
});

interface ExerciseBuilderProps {
  lessonId: number;
  onSave: () => void;
}

export default function ExerciseBuilder({
  lessonId,
  onSave,
}: ExerciseBuilderProps) {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState("flashcards");
  const [prompt, setPrompt] = useState("");
  const [items, setItems] = useState<string[]>([]);
  const [options, setOptions] = useState<string[]>([]);
  const [answer, setAnswer] = useState("");
  const [position, setPosition] = useState(0);
  const [saving, setSaving] = useState(false);

  const create = trpc.content.exercisesCreate.useMutation({
    onSuccess: () => {
      setSaving(false);
      setOpen(false);
      onSave();
      toast.success("Exercise added");
    },
    onError: err => {
      setSaving(false);
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = exerciseSchema.safeParse({
      kind,
      prompt,
      items,
      options,
      answer: answer || undefined,
      position,
    });
    if (!parsed.success) return;
    setSaving(true);
    create.mutate({ lessonId, ...parsed.data });
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Plus size={16} /> Add exercise
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>Add exercise</DialogHeader>
          <form onSubmit={handleSubmit}>
            <DialogContent>
              <div className="grid gap-4 p-4">
                <div>
                  <Label>Kind</Label>
                  <Input
                    value={kind}
                    onChange={e => setKind(e.target.value as any)}
                  />
                </div>
                <div>
                  <Label>Prompt</Label>
                  <Input value={prompt} onChange={e => setPrompt(e.target.value)} />
                </div>
                <div className="col-span-2">
                  <Label>Items (comma-separated)</Label>
                  <Input
                    value={items.join(", ")}
                    onChange={e => setItems(e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                  />
                </div>
                <div className="col-span-2">
                  <Label>Options (comma-separated)</Label>
                  <Input
                    value={options.join(", ")}
                    onChange={e => setOptions(e.target.value.split(",").map(s => s.trim()).filter(Boolean))}
                  />
                </div>
                <div>
                  <Label>Answer (optional)</Label>
                  <Input value={answer} onChange={e => setAnswer(e.target.value)} />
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
                {saving ? "Adding…" : "Add exercise"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
