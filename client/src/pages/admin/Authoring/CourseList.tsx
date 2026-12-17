"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Play, Lock, Save } from "lucide-react";
import { z } from "zod";
import { useForm } from "react-hook-form";

const createCourseSchema = z.object({
  slug: z.string().trim().min(1, "Slug is required").max(120),
  title: z.string().trim().min(1, "Title is required").max(180),
  strapline: z.string().trim().min(1, "Strapline is required").max(240),
  description: z.string().trim().min(1, "Description is required"),
  audience: z.string().trim().min(1, "Audience is required").max(300),
  duration: z.string().trim().min(1, "Duration is required").max(120),
  priceKes: z.number().int().min(0).default(4999),
});

type CourseFormValues = z.infer<typeof createCourseSchema>;

interface CourseListProps {
  onSelectCourse?: (slug: string) => void;
}

export default function CourseList({ onSelectCourse }: CourseListProps = {}) {
  const utils = trpc.useUtils();
  const query = trpc.content.list.useQuery(undefined, {
    enabled: true,
    refetchOnWindowFocus: false,
  });
  const [open, setOpen] = useState(false);

  const publish = trpc.content.publish.useMutation({
    onSuccess: () => {
      toast.success("Course published");
      utils.content.list.invalidate();
    },
    onError: err => toast.error(err.message),
  });
  const unpublish = trpc.content.unpublish.useMutation({
    onSuccess: () => {
      toast.success("Course unpublished");
      utils.content.list.invalidate();
    },
    onError: err => toast.error(err.message),
  });

  const form = useForm<CourseFormValues>({
    defaultValues: {
      slug: "",
      title: "",
      strapline: "",
      description: "",
      audience: "",
      duration: "",
      priceKes: 4999,
    },
  });
  const create = trpc.content.create.useMutation({
    onSuccess: () => {
      form.reset();
      setOpen(false);
      toast.success("Course created");
      utils.content.list.invalidate();
    },
    onError: err => toast.error(err.message),
  });

  const courses = query.data ?? [];
  const isLoading = query.isLoading;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-2 text-[var(--fg-muted)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#16243d] border-t-[var(--brand)]" />
        <p>Loading courses…</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-[var(--fg)] text-lg font-bold">Content Authoring</h2>
          <p className="text-[var(--fg-muted)] text-sm">
            Create and manage DB-driven courses, modules, lessons, sections,
            exercises, quizzes, and simulations.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus size={18} /> New course
        </Button>
      </div>

      <div className="rounded-xl border border-[#16243d]/10 bg-white/60 p-1">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Title</TableHead>
              <TableHead className="w-[20%]">Slug</TableHead>
              <TableHead className="w-[16%]">Status</TableHead>
              <TableHead className="w-[14%]">Modules</TableHead>
              <TableHead className="w-[10%]">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {courses.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="h-24 text-center text-[var(--fg-muted)]">
                  No courses yet. Create your first course to begin authoring.
                </TableCell>
              </TableRow>
            ) : (
              courses.map(course => (
                <TableRow key={course.slug}>
                  <TableCell className="font-medium text-[var(--fg)]">
                    {course.title}
                  </TableCell>
                  <TableCell className="text-xs text-[var(--fg-muted)] font-mono">
                    {course.slug}
                  </TableCell>
                  <TableCell>
                    <Badge variant={course.published ? "default" : "secondary"}>
                      {course.published ? "Published" : "Draft"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-[var(--fg-muted)]">
                    {String(course.moduleCount ?? 0)}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {onSelectCourse ? (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onSelectCourse(course.slug)}
                        >
                          Open editor
                        </Button>
                      ) : null}
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          course.published
                            ? unpublish.mutate(course.slug)
                            : publish.mutate(course.slug)
                        }
                        disabled={publish.isPending || unpublish.isPending}
                      >
                        {course.published ? (
                          <>
                            <Lock size={16} /> Unpublish
                          </>
                        ) : (
                          <>
                            <Play size={16} /> Publish
                          </>
                        )}
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>Create new course</DialogHeader>
          <form onSubmit={form.handleSubmit(async values => {
            await create.mutateAsync(values);
          })}>
            <DialogContent>
              <div className="grid gap-4 p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <Label>Title</Label>
                    <Input {...form.register("title")} />
                    {form.formState.errors.title && (
                      <p className="text-[var(--fg-danger)] text-xs">
                        {form.formState.errors.title.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <Label>Slug</Label>
                    <Input {...form.register("slug")} />
                    {form.formState.errors.slug && (
                      <p className="text-[var(--fg-danger)] text-xs">
                        {form.formState.errors.slug.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>Strapline</Label>
                    <Input {...form.register("strapline")} />
                    {form.formState.errors.strapline && (
                      <p className="text-[var(--fg-danger)] text-xs">
                        {form.formState.errors.strapline.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <Label>Description</Label>
                    <Textarea {...form.register("description")} />
                    {form.formState.errors.description && (
                      <p className="text-[var(--fg-danger)] text-xs">
                        {form.formState.errors.description.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>Audience</Label>
                    <Input {...form.register("audience")} />
                    {form.formState.errors.audience && (
                      <p className="text-[var(--fg-danger)] text-xs">
                        {form.formState.errors.audience.message}
                      </p>
                    )}
                  </div>
                  <div>
                    <Label>Duration</Label>
                    <Input {...form.register("duration")} />
                    {form.formState.errors.duration && (
                      <p className="text-[var(--fg-danger)] text-xs">
                        {form.formState.errors.duration.message}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <Label>Price (KES)</Label>
                    <Input type="number" {...form.register("priceKes")} />
                  </div>
                </div>
              </div>
            </DialogContent>
            <DialogFooter>
              <Button type="button" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? <Save size={16} /> : null} Create course
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
