import { useAuth } from "@/_core/hooks/useAuth";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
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
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminCurriculum() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [newTitle, setNewTitle] = useState("");
  const [newCourseSlug, setNewCourseSlug] = useState("");

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <DashboardLayout title="Curriculum Management">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Curriculum Management
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Create and organise AI-generated curriculum modules separate from
              the existing LMS course content.
            </p>
          </div>
          <Button variant="brand">Add Module</Button>
        </div>

        <Separator />

        {/* Create Module Form */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Create Curriculum Module</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                placeholder="Module title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <Input
                placeholder="Course slug (e.g., mathematics-101)"
                value={newCourseSlug}
                onChange={(e) => setNewCourseSlug(e.target.value)}
              />
            </div>
            <Button variant="outline" disabled={!newTitle || !newCourseSlug}>
              Create Module
            </Button>
          </CardContent>
        </Card>

        {/* Existing Modules */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Curriculum Modules</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[var(--border)]">
                    <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                      Module
                    </th>
                    <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                      Course
                    </th>
                    <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                      Type
                    </th>
                    <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[var(--border)]">
                    <td className="py-3 text-[var(--foreground)]">No modules yet</td>
                    <td className="py-3 text-[var(--muted-foreground)]">—</td>
                    <td className="py-3 text-[var(--muted-foreground)]">—</td>
                    <td className="py-3">
                      <Badge variant="secondary">Draft</Badge>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
