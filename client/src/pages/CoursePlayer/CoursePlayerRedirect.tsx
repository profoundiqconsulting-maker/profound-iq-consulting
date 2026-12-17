/* CoursePlayerRedirect — route contract for /courses/:slug.
 *
 * If a published DB-backed course exists for the slug, redirect to the new
 * DB-driven course player (/courses/:slug/player). Otherwise fall back to
 * the legacy TypeScript CourseWorkspace player. This lets DB-authored
 * courses use the new player while legacy courses keep working unchanged.
 */
"use client";

import { useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Loader2 } from "lucide-react";
import CourseWorkspace from "../CourseWorkspace";

export default function CoursePlayerRedirect() {
  const { slug } = useParams<{ slug: string }>();
  const [, navigate] = useLocation();
  const { loading: authLoading } = useAuth();

  const query = trpc.content.coursesGet.useQuery(slug ?? "", {
    enabled: Boolean(slug) && !authLoading,
  });

  const dbCourse = query.data?.course;

  useEffect(() => {
    if (!slug) return;
    if (dbCourse && !query.isError) {
      navigate(`/courses/${slug}/player`, { replace: true });
    }
  }, [dbCourse, query.isError, slug, navigate]);

  if (authLoading || query.isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f7f3e8]">
        <Loader2 className="h-10 w-10 animate-spin text-[#16243d]" />
      </div>
    );
  }

  if (query.isError) {
    // Fall back to legacy player on any lookup failure.
    return <CourseWorkspace />;
  }

  // DB course exists → redirecting to player. Show nothing during redirect.
  return null;
}
