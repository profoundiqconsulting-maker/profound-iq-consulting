/* ModuleSidebar — DB-driven module/lesson navigation for the course player.
 * Lists modules and their lessons with completion state, letting a learner
 * jump to any lesson.
 */
"use client";

import { useMemo } from "react";
import { ChevronRight, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ModuleSidebarProps {
  courseSlug: string;
  modules: Array<{
    id: number;
    title: string;
    position: number;
    lessons: Array<{ id: number; title: string; position: number }>;
  }>;
  activeLessonId: number | null;
  completedCount: number;
  onSelectLesson: (lessonId: number) => void;
}

export default function ModuleSidebar({
  courseSlug,
  modules,
  activeLessonId,
  completedCount,
  onSelectLesson,
}: ModuleSidebarProps) {
  const totalLessons = useMemo(
    () => modules.reduce((sum, m) => sum + (m.lessons?.length ?? 0), 0),
    [modules]
  );

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Modules</CardTitle>
          <CardDescription>
            {totalLessons} lesson{s(totalLessons)} across{' '}
            {modules.length} module{s(modules.length)}.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-1">
            {modules.map(module => (
              <div key={module.id} className="border-b border-[#16243d]/5 last:border-0">
                <CardHeader className="px-4 py-2">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider text-[var(--fg-muted)]">
                    Module {module.position + 1}
                  </CardTitle>
                </CardHeader>
                <div className="px-4 py-1 space-y-1">
                  {module.lessons.map(lesson => (
                    <Button
                      key={lesson.id}
                      onClick={() => onSelectLesson(lesson.id)}
                      variant={activeLessonId === lesson.id ? "brand" : "ghost"}
                      className="w-full text-left text-sm px-3 py-2 rounded-lg transition-colors"
                    >
                      {lesson.position + 1}. {lesson.title}
                      {activeLessonId === lesson.id && (
                        <Badge variant="secondary" className="ml-2">
                          Current
                        </Badge>
                      )}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Progress</CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-[var(--fg)]">
              {completedCount}
            </div>
            <div className="text-xs text-[var(--fg-muted)]">
              of {totalLessons} lessons
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function s(n: number): string {
  return n === 1 ? "" : "s";
}
