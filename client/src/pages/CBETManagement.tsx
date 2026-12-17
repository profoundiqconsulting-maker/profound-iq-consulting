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
  Building,
  GraduationCap,
  BookOpen,
  ShieldCheck,
  Plus,
  Factory,
  Briefcase,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

const CBET_HIERARCHY = [
  { level: 1, label: "Qualification", icon: GraduationCap, desc: "National TVET qualification" },
  { level: 2, label: "Programme", icon: Briefcase, desc: "Training programme within qualification" },
  { level: 3, label: "Competency Unit", icon: BookOpen, desc: "Unit of competency" },
  { level: 4, label: "Learning Outcomes", icon: ShieldCheck, desc: "What the learner must achieve" },
  { level: 5, label: "Performance Criteria", icon: Factory, desc: "How performance is measured" },
  { level: 6, label: "Assessment Evidence", icon: ShieldCheck, desc: "Evidence of competency" },
];

export default function CBETManagement() {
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
    { key: "hierarchy", label: "CBET Hierarchy", icon: Building },
    { key: "qualifications", label: "Qualifications", icon: GraduationCap },
    { key: "competency-units", label: "Competency Units", icon: BookOpen },
    { key: "assessment", label: "Assessment Evidence", icon: ShieldCheck },
  ];

  return (
    <DashboardLayout title="CBET Framework Management">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              CBET Framework Management
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage TVET Competency-Based Education and Training frameworks.
              Official TVETA / CDACC-sourced content only.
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

        {/* CBET Hierarchy View */}
        {activeView === "hierarchy" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">CBET Competency Hierarchy</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-3">
                {CBET_HIERARCHY.map((h) => (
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

        {/* Qualifications View */}
        {activeView === "qualifications" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">TVET Qualifications</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Qualification Code
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Qualification Name
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Level
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Competency Units
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[var(--border)]/50">
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--foreground)]">No qualifications configured</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Competency Units View */}
        {activeView === "competency-units" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Competency Units</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <p className="text-[var(--muted-foreground)] text-sm">
                Competency units group related learning outcomes with performance
                criteria, knowledge requirements, practical skills, and assessment
                evidence.
              </p>
              <div className="mt-6 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input placeholder="Unit code (e.g., CU_01)" />
                  <Input placeholder="Unit name" />
                  <Input placeholder="Duration (hours)" type="number" />
                  <Input placeholder="Programme" />
                  <Button variant="outline">Add Unit</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Assessment Evidence View */}
        {activeView === "assessment" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Assessment Evidence Types</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="p-4 text-center">
                  <Badge variant="outline" className="mb-2">Observation</Badge>
                  <p className="text-xs text-[var(--muted-foreground)]">Direct observation of performance</p>
                </Card>
                <Card className="p-4 text-center">
                  <Badge variant="outline" className="mb-2">Product</Badge>
                  <p className="text-xs text-[var(--muted-foreground)]">Work product or output</p>
                </Card>
                <Card className="p-4 text-center">
                  <Badge variant="outline" className="mb-2">Questioning</Badge>
                  <p className="text-xs text-[var(--muted-foreground)]">Oral or written questions</p>
                </Card>
                <Card className="p-4 text-center">
                  <Badge variant="outline" className="mb-2">Third Party</Badge>
                  <p className="text-xs text-[var(--muted-foreground)]">Supervisor or peer testimony</p>
                </Card>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
