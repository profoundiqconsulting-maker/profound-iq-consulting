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
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import {
  Globe,
  Building,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Plus,
  Clock,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

const QUALIFICATION_LEVELS = [
  { code: "CERT", label: "Certificate", minCredits: 120 },
  { code: "DIPLOMA", label: "Diploma", minCredits: 240 },
  { code: "BACHELOR", label: "Bachelor's Degree", minCredits: 360 },
  { code: "MASTERS", label: "Master's Degree", minCredits: 180 },
  { code: "PHD", label: "Doctor of Philosophy", minCredits: 360 },
];

const UNI_HIERARCHY = [
  { level: 1, label: "Institution", icon: Building, desc: "University or college" },
  { level: 2, label: "Faculty / School", icon: GraduationCap, desc: "Academic unit within institution" },
  { level: 3, label: "Programme", icon: BookOpen, desc: "Degree programme" },
  { level: 4, label: "Course Unit", icon: ShieldCheck, desc: "Individual course module" },
  { level: 5, label: "Topics", icon: Clock, desc: "Topics within course units" },
];

export default function UniversityManagement() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [activeView, setActiveView] = useState("hierarchy");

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

  const views = [
    { key: "hierarchy", label: "University Hierarchy", icon: Building },
    { key: "institutions", label: "Institutions", icon: Globe },
    { key: "programmes", label: "Programmes", icon: GraduationCap },
    { key: "course-units", label: "Course Units", icon: BookOpen },
  ];

  return (
    <DashboardLayout title="University Framework Management">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              University Framework Management
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage university curriculum frameworks including institutions,
              faculties, programmes, course units, credits, outcomes, and
              graduation requirements.
            </p>
          </div>
          <Button variant="brand" onClick={() => {}}>
            <Plus className="mr-2 h-4 w-4" /> Add Element
          </Button>
        </div>

        <Separator />

        {/* View Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-2">
          {views.map((v) => (
            <Button
              key={v.key}
              variant={activeView === v.key ? "brand" : "outline"}
              size="sm"
              onClick={() => setActiveView(v.key)}
              className="flex items-center gap-2 whitespace-nowrap"
            >
              {v.icon && <v.icon className="h-4 w-4" />}
              {v.label}
            </Button>
          ))}
        </div>

        {/* University Hierarchy View */}
        {activeView === "hierarchy" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">University Curriculum Hierarchy</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-3">
                {UNI_HIERARCHY.map((h) => (
                  <Card key={h.level} className="p-4 border-l-2 border-l-[var(--brand)]">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${h.level <= 3 ? "bg-[var(--brand)]/20 text-[var(--brand)]" : "bg-[var(--muted)]/20 text-[var(--muted-foreground)]"}`}>
                          {h.level}
                        </div>
                        <h.icon className="h-5 w-5 text-[var(--muted-foreground)]" />
                        <div>
                          <p className="text-sm font-bold text-[var(--foreground)]">
                            {h.label}
                          </p>
                          <p className="text-xs text-[var(--muted-foreground)]">
                            {h.desc}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">Configure</Badge>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Institutions View */}
        {activeView === "institutions" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">University Institutions</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Institution Code
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Institution Name
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Type
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Accreditation
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[var(--border)]/50">
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--foreground)]">No institutions configured</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Programmes View */}
        {activeView === "programmes" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Degree Programmes</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {QUALIFICATION_LEVELS.map((q) => (
                  <Card key={q.code} className="p-4 text-center">
                    <Badge variant="secondary" className="mb-2">
                      {q.code}
                    </Badge>
                    <p className="text-sm font-bold text-[var(--foreground)] mb-1">
                      {q.label}
                    </p>
                    <p className="text-xs text-[var(--muted-foreground)] text-center">
                      Min. {q.minCredits} credits
                    </p>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Course Units View */}
        {activeView === "course-units" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Course Units</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <p className="text-[var(--muted-foreground)] text-sm">
                Course units carry credit values and workload hours. Each unit
                has course outcomes, topics, teaching activities, and assessment
                methods aligned to programme outcomes.
              </p>
              <div className="mt-6 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input placeholder="Course code (e.g., CS101)" />
                  <Input placeholder="Course name" />
                  <Input placeholder="Credits" type="number" />
                  <Input placeholder="Year / Semester" />
                  <Button variant="outline">Add Unit</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
