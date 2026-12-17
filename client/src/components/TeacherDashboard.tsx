"use client";

import { useState, useEffect } from "react";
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
import { Loader2, Plus, Users, Clock, FileText, BarChart3 } from "lucide-react";
import {
  getTeacherDashboard,
  getTeacherSchemeOfWork,
  listClasses,
  listClassLearners,
  listSubjects,
  listRubrics,
  getRemediationRecommendations,
  listTeacherAssignments,
} from "@/lib/ai";
import DashboardLayout from "@/components/DashboardLayout";

export default function TeacherDashboard() {
  const [dashboard, setDashboard] = useState<Record<string, unknown> | null>(null);
  [dashboard, setDashboard];
  const [classes, setClasses] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [dash, cls] = await Promise.all([
        getTeacherDashboard(),
        listClasses(0), // institution_id 0 = use user's accessible institutions
      ]);
      setDashboard(dash);
      setClasses(cls);
    } catch (err) {
      console.error("Failed to load teacher dashboard:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <DashboardLayout title="Teacher Workspace">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Teacher Workspace
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage your classes, learners, resources, and assessments.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="brand" onClick={() => setActiveTab("overview")}>
              Overview
            </Button>
            <Button variant="outline" onClick={() => setActiveTab("classes")}>
              Classes
            </Button>
            <Button variant="outline" onClick={() => setActiveTab("assignments")}>
              Assignments
            </Button>
            <Button variant="outline" onClick={() => setActiveTab("resources")}>
              Resources
            </Button>
          </div>
        </div>

        <Separator />

        {activeTab === "overview" && (
          <OverviewTab dashboard={dashboard} classes={classes} />
        )}

        {activeTab === "classes" && (
          <ClassesTab classes={classes} />
        )}

        {activeTab === "assignments" && (
          <AssignmentsTab />
        )}

        {activeTab === "resources" && (
          <ResourcesTab />
        )}
      </div>
    </DashboardLayout>
  );
}

function OverviewTab({
  dashboard,
  classes,
}: {
  dashboard: Record<string, unknown> | null;
  classes: Array<Record<string, unknown>>;
}) {
  const classCount = dashboard?.["class_count"] || 0;
  const learnerCount = dashboard?.["learner_count"] || 0;
  const resourceCount = dashboard?.["resource_count"] || 0;
  const assignmentCount = dashboard?.["assignment_count"] || 0;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard
          title="Classes"
          value={classCount.toString()}
          icon={<Users className="h-6 w-6" />}
          color="bg-[var(--brand)]/20 text-[var(--brand)]"
        />
        <StatCard
          title="Learners"
          value={learnerCount.toString()}
          icon={<Users className="h-6 w-6" />}
          color="bg-[var(--success)]/20 text-[var(--success)]"
        />
        <StatCard
          title="Resources"
          value={resourceCount.toString()}
          icon={<FileText className="h-6 w-6" />}
          color="bg-[var(--muted)]/20 text-[var(--muted-foreground)]"
        />
        <StatCard
          title="Assignments"
          value={assignmentCount.toString()}
          icon={<BarChart3 className="h-6 w-6" />}
          color="bg-[var(--warning)]/20 text-[var(--warning)]"
        />
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <Button variant="outline" className="w-full">
              Create Assignment
            </Button>
            <Button variant="outline" className="w-full">
              View Learner Progress
            </Button>
            <Button variant="outline" className="w-full">
              Manage Resources
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Assigned Classes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Assigned Classes</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {classes.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No classes assigned yet.
            </p>
          ) : (
            <div className="space-y-2">
              {classes.map((c) => (
                <div
                  key={String(c.class_id || c.id || "")}
                  className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/20"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {String(c.class_name || c.classCode || "Unknown Class")}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {String(c.class_code || "")} • {String(c.education_level || "")}
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-[10px] px-2 py-1">
                    Active
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: string;
  icon: React.ReactElement;
  color: string;
}) {
  return (
    <div className={`p-4 rounded-lg border border-[var(--border)]/50 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[9px] text-[var(--muted-foreground)] uppercase">
            {title}
          </p>
          <span className="text-xl font-bold text-[var(--foreground)]">{value}</span>
        </div>
        <div className="p-2 bg-[var(--border)]/20 rounded">{icon}</div>
      </div>
    </div>
  );
}

function ClassesTab({ classes }: { classes: Array<Record<string, unknown>> }) {
  const [selectedClass, setSelectedClass] = useState<Record<string, unknown> | null>(null);
  const [learners, setLearners] = useState<Array<Record<string, unknown>>>([]);
  const [loadingLearners, setLoadingLearners] = useState(false);

  const handleViewLearners = async (c: Record<string, unknown>) => {
    setSelectedClass(c);
    setLoadingLearners(true);
    try {
      const classId = Number(c.class_id || c.id || 0);
      const l = await listClassLearners(classId);
      setLearners(l);
    } catch (err) {
      console.error("Failed to load learners:", err);
    } finally {
      setLoadingLearners(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">All Classes</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-2">
          {classes.length === 0 ? (
            <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
              No classes found.
            </p>
          ) : (
            <div className="space-y-2">
              {classes.map((c) => (
                <div
                  key={String(c.class_id || c.id || "")}
                  onClick={() => handleViewLearners(c)}
                  className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer transition-colors"
                >
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {String(c.class_name || c.className || "Unknown")}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {String(c.class_code || c.classCode)} •
                      {String(c.education_level || "")} •
                      {String(c.academic_year || "")}
                    </p>
                  </div>
                  <span className="text-[10px] text-[var(--muted-foreground)]">
                    Click to view learners
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {selectedClass && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">
              Learners in {String(selectedClass.class_name || selectedClass.className || "")}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {loadingLearners ? (
              <div className="flex items-center justify-center py-4">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            ) : (
              <div className="space-y-2">
                {learners.length === 0 ? (
                  <p className="text-[var(--muted-foreground)] text-sm text-center py-4">
                    No learners enrolled yet.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {learners.map((l) => (
                      <div
                        key={String(l.user_open_id || l.userOpenId || "")}
                        className="flex items-center justify-between p-2 rounded border border-[var(--border)]/50"
                      >
                        <span className="text-xs text-[var(--foreground)]">
                          {String(l.user_open_id || l.userOpenId)}
                        </span>
                        <Badge variant="outline" className="text-[10px] px-2 py-1">
                          {String(l.status || "active")}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function AssignmentsTab() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Assignments</CardTitle>
          <CardDescription className="text-[10px]">
            Create and manage assignments for your classes.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Button variant="brand" className="w-full">
            Create Assignment
          </Button>
          <div className="text-center py-8 text-[var(--muted-foreground)]">
            No assignments yet.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ResourcesTab() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold">Teaching Resources</CardTitle>
          <CardDescription className="text-[10px]">
            Manage your AI-generated teaching resources.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0 space-y-3">
          <Button variant="outline" className="w-full">
            Browse Resources
          </Button>
          <div className="text-center py-8 text-[var(--muted-foreground)]">
            No resources yet.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
