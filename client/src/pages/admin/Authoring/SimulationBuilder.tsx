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
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus } from "lucide-react";
import { z } from "zod";

const simulationSchema = z.object({
  prompt: z.string().trim().min(1, "Prompt is required"),
  options: z.array(z.string()).min(2, "Add at least 2 options"),
  feedback: z.array(z.string()).min(2, "Add feedback for each option"),
  position: z.number().int().min(0).default(0),
});

interface SimulationBuilderProps {
  lessonId: number;
  onSave: () => void;
}

export default function SimulationBuilder({
  lessonId,
  onSave,
}: SimulationBuilderProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [feedback, setFeedback] = useState(["", ""]);
  const [position, setPosition] = useState(0);
  const [saving, setSaving] = useState(false);

  const create = trpc.content.simulationsCreate.useMutation({
    onSuccess: () => {
      setSaving(false);
      setOpen(false);
      onSave();
      toast.success("Simulation added");
    },
    onError: err => {
      setSaving(false);
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = simulationSchema.safeParse({
      prompt,
      options: options.filter(Boolean),
      feedback: feedback.filter(Boolean),
      position,
    });
    if (!parsed.success) return;
    setSaving(true);
    create.mutate({ lessonId, ...parsed.data });
  };

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        <Plus size={16} /> Add simulation
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>Add simulation</DialogHeader>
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
                <div className="col-span-2">
                  <Label>Feedback (one per line, matching options)</Label>
                  <Textarea
                    value={feedback.join("\n")}
                    onChange={e => setFeedback(e.target.value.split("\n"))}
                  />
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
                {saving ? "Adding…" : "Add simulation"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
