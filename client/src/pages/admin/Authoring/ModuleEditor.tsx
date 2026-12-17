"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface ModuleEditorProps {
  courseSlug: string;
  moduleId: number;
  onSelectLesson: (lessonId: number) => void;
}

export default function ModuleEditor({
  courseSlug,
  moduleId,
  onSelectLesson,
}: ModuleEditorProps) {
  const query = trpc.content.getBySlug.useQuery(courseSlug);
  const [newTitle, setNewTitle] = useState("");
  const createLesson = trpc.content.lessonsCreate.useMutation({
    onSuccess: () => {
      setNewTitle("");
      toast.success("Lesson added");
      query.refetch();
    },
    onError: err => toast.error(err.message),
  });

  if (query.isLoading) {
    return <div className="text-[var(--fg-muted)]">Loading module…</div>;
  }
  const course = query.data?.course;
  const modules = query.data?.modules ?? [];
  const module = modules.find(m => m.id === moduleId);
  const lessons = module?.lessons ?? [];
  if (!course || !module) {
    return <div className="text-[var(--fg-muted)]">Module not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h2 className="text-[var(--fg)] text-lg font-bold">{module.title}</h2>
        <span className="text-xs px-2 py-1 rounded border border-[#16243d]/20 text-[var(--fg-muted)]">
          Course: {course.title}
        </span>
      </div>
      {module.promise && (
        <p className="text-[var(--fg-muted)] text-sm italic">{module.promise}</p>
      )}

      <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
        <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
          Lessons ({lessons.length})
        </h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[1/4]">Position</TableHead>
              <TableHead className="w-[1/2]">Title</TableHead>
              <TableHead className="w-[1/4]">Duration</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {lessons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-20 text-center text-[var(--fg-muted)]">
                  No lessons yet. Add one below.
                </TableCell>
              </TableRow>
            ) : (
              lessons.map(lesson => (
                <TableRow key={lesson.id}>
                  <TableCell className="text-xs text-[var(--fg-muted)]">
                    {String(lesson.position + 1)}
                  </TableCell>
                  <TableCell className="font-medium text-[var(--fg)]">
                    {lesson.title}
                  </TableCell>
                  <TableCell className="text-xs text-[var(--fg-muted)]">
                    {String(lesson.durationMinutes)} min
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => onSelectLesson(lesson.id)}
                    >
                      Open lesson
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
        <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
          Add lesson
        </h3>
        <form
          onSubmit={e => {
            e.preventDefault();
            createLesson.mutate({
              moduleId,
              title: newTitle,
              position: lessons.length,
            });
          }}
        >
          <div className="flex gap-3 items-end">
            <div className="flex-1">
              <Label>Title</Label>
              <Input
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Recognizing stress signals"
              />
            </div>
            <Button type="submit" disabled={createLesson.isPending}>
              {createLesson.isPending ? "Adding…" : "Add lesson"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
