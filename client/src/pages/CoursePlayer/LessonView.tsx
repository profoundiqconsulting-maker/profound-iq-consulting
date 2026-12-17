/* LessonView — renders a single DB-driven lesson: sections, exercises,
 * quiz, and simulation. Marks the lesson complete when the learner finishes.
 */
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import SectionRenderer from "./SectionRenderer";
import ExerciseRenderer from "./ExerciseRenderer";
import QuizRenderer from "./QuizRenderer";
import SimulationRenderer from "./SimulationRenderer";
import { AITutorWidget } from "@/components/AITutorWidget";

interface LessonViewProps {
  lesson: {
    id: number;
    title: string;
    summary: string | null;
    outcome: string | null;
    durationMinutes: number;
    objectives: string[];
  };
  sections: Array<{
    id: number;
    heading: string;
    body: string;
    callout: string | null;
    position: number;
  }>;
  exercises: Array<{
    id: number;
    kind: string;
    prompt: string;
    items: string[];
    options: string[];
    answer: string | null;
    position: number;
  }>;
  quizzes: Array<{
    id: number;
    prompt: string;
    options: string[];
    correctOption: number;
    explanation: string | null;
    format: string;
    position: number;
  }>;
  simulations: Array<{
    id: number;
    prompt: string;
    options: string[];
    feedback: string[];
    position: number;
  }>;
  moduleId: number;
  courseSlug: string;
  courseTitle: string;
  lessonTitle: string;
  userId?: string;
  onComplete: () => void;
}

export default function LessonView({
  lesson,
  sections,
  exercises,
  quizzes,
  simulations,
  moduleId,
  courseSlug,
  courseTitle,
  lessonTitle,
  userId,
  onComplete,
}: LessonViewProps) {
  const lessonContext = {
    courseSlug,
    lessonId: String(lesson.id),
    lessonTitle,
    courseTitle,
  };
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-bold">{lesson.title}</CardTitle>
          {lesson.summary && (
            <CardDescription>{lesson.summary}</CardDescription>
          )}
        </CardHeader>
        <CardContent className="pt-0">
          {lesson.objectives.length > 0 && (
            <div className="mb-4">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)] mb-2">
                Objectives
              </h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-[var(--fg-muted)]">
                {lesson.objectives.map((obj, i) => (
                  <li key={i}>{obj}</li>
                ))}
              </ul>
            </div>
          )}
          {lesson.outcome && (
            <p className="text-sm italic text-[var(--fg-muted)] mb-4">
              {lesson.outcome}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Lesson sections */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Content</CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0 space-y-4">
          {sections.length === 0 ? (
            <p className="text-[var(--fg-muted)] text-sm">No sections yet.</p>
          ) : (
            sections.map(section => (
              <SectionRenderer key={section.id} section={section} />
            ))
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="grid gap-4">
        {exercises.length > 0 && (
          <ExerciseRenderer
            lessonId={lesson.id}
            courseSlug={courseSlug}
            exercises={exercises}
          />
        )}
        {quizzes.length > 0 && (
          <QuizRenderer
            lessonId={lesson.id}
            courseSlug={courseSlug}
            quizzes={quizzes}
          />
        )}
        {simulations.length > 0 && (
          <SimulationRenderer
            lessonId={lesson.id}
            courseSlug={courseSlug}
            simulations={simulations}
          />
        )}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <Badge variant="secondary">Module {moduleId + 1}</Badge>
        <span className="text-[var(--fg-muted)] text-xs">
          {lesson.durationMinutes} min
        </span>
      </div>

      <Button
        onClick={() => {
          onComplete();
        }}
        className="mt-6"
      >
        Mark complete
      </Button>

      {/* AI Tutor Panel */}
      <div className="mt-8 border border-[var(--border)] rounded-xl bg-[var(--card)] p-4">
        <AITutorWidget
          lessonContext={lessonContext}
          userId={userId}
        />
      </div>
    </div>
  );
}
