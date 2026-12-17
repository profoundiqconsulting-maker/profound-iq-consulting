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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit2 } from "lucide-react";
import { z } from "zod";

const sectionSchema = z.object({
  heading: z.string().trim().min(1, "Heading is required").max(180),
  body: z.string().trim().min(1, "Body is required"),
  callout: z.string().optional(),
  position: z.number().int().min(0).default(0),
});

interface SectionEditorProps {
  lessonId: number;
  section?: { id: number; heading: string; body: string; callout?: string | null; position: number };
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: () => void;
}

export default function SectionEditor({
  lessonId,
  section,
  open,
  onOpenChange,
  onSave,
}: SectionEditorProps) {
  const [heading, setHeading] = useState(section?.heading ?? "");
  const [body, setBody] = useState(section?.body ?? "");
  const [callout, setCallout] = useState(section?.callout ?? "");
  const [position, setPosition] = useState(section?.position ?? 0);
  const [saving, setSaving] = useState(false);

  const update = section
    ? trpc.content.sectionsUpdate.useMutation({
        onSuccess: () => {
          setSaving(false);
          onOpenChange(false);
          onSave();
          toast.success("Section updated");
        },
        onError: err => {
          setSaving(false);
          toast.error(err.message);
        },
      })
    : null;

  const create = trpc.content.sectionsCreate.useMutation({
    onSuccess: () => {
      setSaving(false);
      onOpenChange(false);
      onSave();
      toast.success("Section added");
    },
    onError: err => {
      setSaving(false);
      toast.error(err.message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = sectionSchema.safeParse({ heading, body, callout: callout || undefined, position });
    if (!parsed.success) return;
    setSaving(true);
    if (section && update) {
      update.mutate({ id: section.id, ...parsed.data });
    } else {
      create.mutate({ lessonId, ...parsed.data });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {section ? <Edit2 size={16} /> : <Plus size={16} />}{" "}
          {section ? "Edit section" : "Add section"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>{section ? "Edit section" : "Add section"}</DialogHeader>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <div className="grid gap-4 p-4">
              <div>
                <Label>Heading</Label>
                <Input value={heading} onChange={e => setHeading(e.target.value)} />
              </div>
              <div className="col-span-2">
                <Label>Body</Label>
                <Textarea value={body} onChange={e => setBody(e.target.value)} />
              </div>
              <div>
                <Label>Callout (optional)</Label>
                <Input value={callout} onChange={e => setCallout(e.target.value)} />
              </div>
              <div>
                <Label>Position</Label>
                <Input type="number" value={position} onChange={e => setPosition(Number(e.target.value) || 0)} />
              </div>
            </div>
          </DialogContent>
          <DialogFooter>
            <Button type="button" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : section ? "Save changes" : "Add section"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
