import { trpc } from "./trpc";

export type LessonContext = {
  courseSlug: string;
  lessonId: string;
  lessonTitle?: string;
  courseTitle?: string;
};

export { trpc };