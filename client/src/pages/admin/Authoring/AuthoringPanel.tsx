"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";
import CourseList from "./CourseList";
import CourseEditor from "./CourseEditor";
import ModuleEditor from "./ModuleEditor";
import LessonEditor from "./LessonEditor";

type View =
  | { kind: "list" }
  | { kind: "course"; courseSlug: string }
  | { kind: "module"; courseSlug: string; moduleId: number }
  | { kind: "lesson"; courseSlug: string; moduleId: number; lessonId: number };

export default function AuthoringPanel() {
  const [view, setView] = useState<View>({ kind: "list" });

  const back = () => {
    switch (view.kind) {
      case "course":
        setView({ kind: "list" });
        break;
      case "module":
        setView({ kind: "course", courseSlug: view.courseSlug });
        break;
      case "lesson":
        setView({ kind: "module", courseSlug: view.courseSlug, moduleId: view.moduleId });
        break;
      default:
        break;
    }
  };

  const renderView = () => {
    switch (view.kind) {
      case "list":
        return (
          <CourseList
            onSelectCourse={slug => setView({ kind: "course", courseSlug: slug })}
          />
        );
      case "course":
        return (
          <div className="flex items-center gap-2 mb-2">
            <Button onClick={back} variant="outline" size="sm">
              ← Back to courses
            </Button>
            <CourseEditor
              courseSlug={view.courseSlug}
              onSelectModule={moduleId =>
                setView({ kind: "module", courseSlug: view.courseSlug, moduleId })
              }
            />
          </div>
        );
      case "module":
        return (
          <div className="flex items-center gap-2 mb-2">
            <Button onClick={back} variant="outline" size="sm">
              ← Back to {view.courseSlug}
            </Button>
            <ModuleEditor
              courseSlug={view.courseSlug}
              moduleId={view.moduleId}
              onSelectLesson={lessonId =>
                setView({
                  kind: "lesson",
                  courseSlug: view.courseSlug,
                  moduleId: view.moduleId,
                  lessonId,
                })
              }
            />
          </div>
        );
      case "lesson":
        return (
          <div className="flex items-center gap-2 mb-2">
            <Button onClick={back} variant="outline" size="sm">
              ← Back to module
            </Button>
            <LessonEditor lessonId={view.lessonId} />
          </div>
        );
    }
  };

  return <div className="space-y-6">{renderView()}</div>;
}
