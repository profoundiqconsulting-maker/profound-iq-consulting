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

interface CourseEditorProps {
  courseSlug: string;
  onSelectModule: (moduleId: number) => void;
}

export default function CourseEditor({
  courseSlug,
  onSelectModule,
}: CourseEditorProps) {
  const query = trpc.content.getBySlug.useQuery(courseSlug);
  const [newTitle, setNewTitle] = useState("");
  const [newPromise, setNewPromise] = useState("");
  const createModule = trpc.content.modulesCreate.useMutation({
    onSuccess: () => {
      setNewTitle("");
      setNewPromise("");
      toast.success("Module added");
      query.refetch();
    },
    onError: err => toast.error(err.message),
  });

  if (query.isLoading) {
    return <div className="text-[var(--fg-muted)]">Loading course…</div>;
  }
  const course = query.data?.course;
  const modules = query.data?.modules ?? [];
  if (!course) {
    return <div className="text-[var(--fg-muted)]">Course not found.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h2 className="text-[var(--fg)] text-lg font-bold">{course.title}</h2>
        <span className="text-xs px-2 py-1 rounded border border-[#16243d]/20 text-[var(--fg-muted)]">
          {course.published ? "Published" : "Draft"}
        </span>
      </div>
      <p className="text-[var(--fg-muted)] text-sm">{course.strapline}</p>

      <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-4">
        <h3 className="text-sm font-semibold text-[var(--fg)] mb-3">
          Modules ({modules.length})
        </h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[1/4]">Position</TableHead>
              <TableHead className="w-[3/4]">Title</TableHead>
              <TableHead className="w-[1/4]">Lessons</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {modules.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="h-20 text-center text-[var(--fg-muted)]">
                  No modules yet. Add one below.
                </TableCell>
              </TableRow>
            ) : (
              modules.map(module => (
                <TableRow key={module.id}>
                  <TableCell className="text-xs text-[var(--fg-muted)]">
                    {String(module.position + 1)}
                  </TableCell>
                  <TableCell className="font-medium text-[var(--fg)]">
                    {module.title}
                  </TableCell>
                  <TableCell className="text-xs text-[var(--fg-muted)]">
                    {String(module.lessons?.length ?? 0)}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      onClick={() => onSelectModule(module.id)}
                    >
                      Open module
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
          Add module
        </h3>
        <form
          onSubmit={e => {
            e.preventDefault();
            createModule.mutate({
              courseSlug,
              title: newTitle,
              promise: newPromise || undefined,
              position: modules.length,
            });
          }}
        >
          <div className="grid grid-cols-2 gap-3 items-end">
            <div className="col-span-2">
              <Label>Title</Label>
              <Input
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Foundations of resilience"
              />
            </div>
            <div>
              <Label>Promise (optional)</Label>
              <Input
                value={newPromise}
                onChange={e => setNewPromise(e.target.value)}
                placeholder="What learners will be able to do"
              />
            </div>
            <Button type="submit" disabled={createModule.isPending}>
              {createModule.isPending ? "Adding…" : "Add module"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
