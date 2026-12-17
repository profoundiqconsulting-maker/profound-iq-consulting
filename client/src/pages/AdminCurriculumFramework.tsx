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
import {
  Globe,
  School,
  Building,
  FileText,
  ShieldCheck,
  Clock,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminCurriculumFramework() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [activeTab, setActiveTab] = useState("governance");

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

  const tabs = [
    { key: "governance", label: "Governance", icon: ShieldCheck },
    { key: "cbe", label: "CBE Framework", icon: School },
    { key: "cbet", label: "CBET Framework", icon: Building },
    { key: "university", label: "University", icon: Globe },
  ];

  return (
    <DashboardLayout title="Curriculum Framework Engine">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Curriculum Framework Engine
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage CBE, CBET, and University curriculum frameworks.
              Distinguishes official, institutional, teacher, AI-generated,
              and learner content.
            </p>
          </div>
          <div className="flex gap-2">
            {tabs.map((tab) => (
              <Button
                key={tab.key}
                variant={activeTab === tab.key ? "brand" : "outline"}
                onClick={() => setActiveTab(tab.key)}
                className="flex items-center gap-2"
              >
                {tab.icon && <tab.icon className="h-4 w-4" />}
                {tab.label}
              </Button>
            ))}
          </div>
        </div>

        <Separator />

        {activeTab === "governance" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">
                  Framework Governance
                </CardTitle>
                <CardDescription>
                  Countries, frameworks, versions, sources, and approval
                  workflow for curriculum data governance.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <div className="flex items-center gap-3">
                      <Globe className="h-6 w-6 text-[var(--muted-foreground)]" />
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Countries
                        </p>
                        <p className="text-sm font-bold text-[var(--foreground)]">
                          —
                        </p>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-3">
                      <School className="h-6 w-6 text-[var(--muted-foreground)]" />
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Frameworks
                        </p>
                        <p className="text-sm font-bold text-[var(--foreground)]">
                          —
                        </p>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <div className="flex items-center gap-3">
                      <FileText className="h-6 w-6 text-[var(--muted-foreground)]" />
                      <div>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          Versions
                        </p>
                        <p className="text-sm font-bold text-[var(--foreground)]">
                          —
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">Content Source Classification</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                    <span className="text-sm text-[var(--foreground)]">Official Curriculum</span>
                    <Badge variant="default">KICD / TVETA / CDACC</Badge>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                    <span className="text-sm text-[var(--foreground)]">Institutional Material</span>
                    <Badge variant="secondary">Approved by institution</Badge>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                    <span className="text-sm text-[var(--foreground)]">Teacher-Created</span>
                    <Badge variant="outline">Teacher workspace</Badge>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                    <span className="text-sm text-[var(--foreground)]">AI-Generated Supplementary</span>
                    <Badge variant="outline">AI tutor</Badge>
                  </div>
                  <div className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                    <span className="text-sm text-[var(--foreground)]">Learner-Uploaded</span>
                    <Badge variant="outline">User submissions</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "cbe" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">CBE — Competency-Based Education</CardTitle>
                <CardDescription>
                  Kenyan school education: Pre-Primary (PP1-PP2), Lower Primary
                  (G1-3), Upper Primary (G4-6), Junior School (G7-9), Senior
                  School (G10-12) with STEM / Social Sciences / Arts & Sports
                  Science pathways.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      Education Levels
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">PP1-PP2</span>
                        <Badge variant="secondary">Pre-Primary</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">G1-G3</span>
                        <Badge variant="secondary">Lower Primary</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">G4-G6</span>
                        <Badge variant="secondary">Upper Primary</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">G7-G9</span>
                        <Badge variant="secondary">Junior School</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">G10-G12</span>
                        <Badge variant="secondary">Senior School</Badge>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      Senior School Pathways
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">STEM</span>
                        <Badge variant="outline">Science, Tech, Engineering, Math</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Social Sciences</span>
                        <Badge variant="outline">Humanities, Business, Languages</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Arts & Sports</span>
                        <Badge variant="outline">Creative Arts, Sports Science</Badge>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      CBE Elements
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Learning Areas</span>
                        <Badge variant="outline">Subjects per level</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Strands / Sub-Strands</span>
                        <Badge variant="outline">Content structure</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Learning Outcomes</span>
                        <Badge variant="outline">Competency outcomes</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Values / PCIs</span>
                        <Badge variant="outline">Core values & issues</Badge>
                      </div>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "cbet" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">CBET — Competency-Based Education and Training</CardTitle>
                <CardDescription>
                  TVET structure: Qualification, Programme, Competency Unit,
                  Learning Outcomes, Performance Criteria, Knowledge
                  Requirements, Practical Skills, Training Activities,
                  Assessment Evidence, Workplace Learning.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      CBET Hierarchy
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Qualification</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Programme</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Programme</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Competency Unit</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Competency Unit</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Learning Outcomes</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Learning Outcomes</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Performance Criteria</span>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      Assessment Components
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Knowledge Requirements</span>
                        <Badge variant="outline">Theory</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Practical Skills</span>
                        <Badge variant="outline">Hands-on</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Training Activities</span>
                        <Badge variant="outline">Practice</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Assessment Evidence</span>
                        <Badge variant="outline">Evidence collection</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Workplace Learning</span>
                        <Badge variant="outline">On-the-job</Badge>
                      </div>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "university" && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-semibold">University / Higher Education Framework</CardTitle>
                <CardDescription>
                  Institution, Faculty/School, Programme, Qualification Level,
                  Course Unit, Credit and Workload, Course Outcomes, Topics,
                  Teaching Activities, Assessment Methods, Programme Outcomes,
                  Graduation and Progression Requirements.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      University Hierarchy
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Institution</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Faculty / School</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Faculty</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Programme</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Programme</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Course Unit</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[var(--muted-foreground)] text-xs">Course Unit</span>
                        <span className="text-xs text-[var(--foreground)]">→</span>
                        <span className="text-[var(--muted-foreground)] text-xs">Topics</span>
                      </div>
                    </div>
                  </Card>
                  <Card className="p-4">
                    <p className="text-xs text-[var(--muted-foreground)] font-medium mb-2">
                      Qualification Levels
                    </p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Certificate</span>
                        <Badge variant="outline">Entry level</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Diploma</span>
                        <Badge variant="outline">Intermediate</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Bachelor's</span>
                        <Badge variant="outline">Undergraduate</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">Master's</span>
                        <Badge variant="outline">Graduate</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[var(--muted-foreground)]">PhD</span>
                        <Badge variant="outline">Doctoral</Badge>
                      </div>
                    </div>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
