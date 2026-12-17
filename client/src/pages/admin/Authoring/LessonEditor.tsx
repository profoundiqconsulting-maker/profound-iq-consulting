"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionEditor from "./SectionEditor";
import ExerciseBuilder from "./ExerciseBuilder";
import QuizBuilder from "./QuizBuilder";
import SimulationBuilder from "./SimulationBuilder";

interface LessonEditorProps {
  lessonId: number;
}

export default function LessonEditor({ lessonId }: LessonEditorProps) {
  const query = trpc.content.lessonsGet.useQuery({ lessonId });
  const [title, setTitle] = useState("");
  const [addSectionOpen, setAddSectionOpen] = useState(false);
  const [editingSectionId, setEditingSectionId] = useState<number | null>(null);
  const updateLesson = trpc.content.lessonsUpdate.useMutation({
    onSuccess: () => {
      toast.success("Lesson updated");
      query.refetch();
    },
    onError: err => toast.error(err.message),
  });

  if (query.isLoading) {
    return <div className="text-[var(--fg-muted)]">Loading lesson…</div>;
  }
  const data = query.data;
  if (!data) {
    return <div className="text-[var(--fg-muted)]">Lesson not found.</div>;
  }

  const { lesson, module, course, sections, exercises, quizzes, simulations } =
    data;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h2 className="text-[var(--fg)] text-lg font-bold">{lesson.title}</h2>
        <span className="text-xs px-2 py-1 rounded border border-[#16243d]/20 text-[var(--fg-muted)]">
          {course.published ? "Published course" : "Draft course"}
        </span>
      </div>
      <p className="text-[var(--fg-muted)] text-sm">
        Module: {module.title} &nbsp;·&nbsp; Course: {course.title}
      </p>

      <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
        <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">Lesson details</h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Title</Label>
            <Input
              value={title}
              onChange={e => setTitle(e.target.value)}
              defaultValue={lesson.title}
            />
          </div>
          <div>
            <Label>Duration (min)</Label>
            <Input
              type="number"
              defaultValue={String(lesson.durationMinutes)}
              readOnly
            />
          </div>
        </div>
        <Button
          onClick={() => updateLesson.mutate({ id: lessonId, title })}
          disabled={updateLesson.isPending}
        >
          {updateLesson.isPending ? "Saving…" : "Save title"}
        </Button>
      </div>

      <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
        <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
          Sections ({sections.length})
        </h3>
        <div className="space-y-3">
          {sections.map(section => (
            <div key={section.id} className="p-3 border border-[#16243d]/10 rounded-lg">
              <div className="flex items-center justify-between mb-1">
                <span className="font-medium text-[var(--fg)]">{section.heading}</span>
                <span className="text-xs text-[var(--fg-muted)]">
                  position {section.position + 1}
                </span>
              </div>
              <p className="text-[var(--fg-muted)] text-sm mb-2 line-clamp-2">
                {section.body}
              </p>
              {section.callout && (
                <p className="text-xs italic text-[var(--fg-muted)]">{section.callout}</p>
              )}
              <SectionEditor
                lessonId={lessonId}
                section={section}
                open={editingSectionId === section.id}
                onOpenChange={open =>
                  setEditingSectionId(open ? section.id : null)
                }
                onSave={() => query.refetch()}
              />
            </div>
          ))}
          <div className="pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setAddSectionOpen(true)}
            >
              Add section
            </Button>
          </div>
          <SectionEditor
            lessonId={lessonId}
            open={addSectionOpen}
            onOpenChange={setAddSectionOpen}
            onSave={() => query.refetch()}
          />
        </div>
      </div>

      <div className="grid gap-4">
        <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
          <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
            Exercises ({exercises.length})
          </h3>
          <ExerciseBuilder lessonId={lessonId} onSave={() => query.refetch()} />
        </div>
        <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
          <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
            Quizzes ({quizzes.length})
          </h3>
          <QuizBuilder lessonId={lessonId} onSave={() => query.refetch()} />
        </div>
        <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
          <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
            Simulations ({simulations.length})
          </h3>
          <SimulationBuilder lessonId={lessonId} onSave={() => query.refetch()} />
        </div>
      </div>
    </div>
  );
}
