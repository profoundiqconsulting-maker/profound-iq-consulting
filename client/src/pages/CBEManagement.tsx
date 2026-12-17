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
  School,
  BookOpen,
  GraduationCap,
  ShieldCheck,
  Plus,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

const LEVEL_CATEGORIES = [
  { code: "PRE_PRIMARY", label: "Pre-Primary (PP1-PP2)", icon: BookOpen },
  { code: "LOWER_PRIMARY", label: "Lower Primary (G1-G3)", icon: School },
  { code: "UPPER_PRIMARY", label: "Upper Primary (G4-G6)", icon: School },
  { code: "JUNIOR_SCHOOL", label: "Junior School (G7-G9)", icon: GraduationCap },
  { code: "SENIOR_SCHOOL", label: "Senior School (G10-G12)", icon: GraduationCap },
];

const PATHWAYS = [
  { code: "STEM", label: "STEM", desc: "Science, Technology, Engineering, Mathematics" },
  { code: "SOCIAL_SCIENCES", label: "Social Sciences", desc: "Humanities, Business, Languages" },
  { code: "ARTS_SPORTS", label: "Arts & Sports Science", desc: "Creative Arts, Sports Science" },
];

export default function CBEManagement() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [activeView, setActiveView] = useState("levels");
  const [newLevelCode, setNewLevelCode] = useState("");
  const [newLevelName, setNewLevelName] = useState("");
  const [newAreaCode, setNewAreaCode] = useState("");
  const [newAreaName, setNewAreaName] = useState("");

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
    { key: "levels", label: "Education Levels", icon: School },
    { key: "pathways", label: "Senior Pathways", icon: GraduationCap },
    { key: "learning-areas", label: "Learning Areas", icon: BookOpen },
    { key: "outcomes", label: "Learning Outcomes", icon: ShieldCheck },
  ];

  return (
    <DashboardLayout title="CBE Framework Management">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              CBE Framework Management
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage Kenyan Competency-Based Education curriculum elements.
              Official KICD-sourced content only.
            </p>
          </div>
          <Button variant="brand" onClick={() => setNewLevelCode("")}>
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

        {/* Education Levels View */}
        {activeView === "levels" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Education Levels</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {LEVEL_CATEGORIES.map((cat) => (
                  <Card key={cat.code} className="p-4 border-l-2 border-l-[var(--brand)]">
                    <div className="flex items-center gap-3 mb-3">
                      <cat.icon className="h-5 w-5 text-[var(--brand)]" />
                      <div>
                        <p className="text-sm font-bold text-[var(--foreground)]">
                          {cat.label}
                        </p>
                        <p className="text-xs text-[var(--muted-foreground)]">
                          {cat.code}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs text-[var(--muted-foreground)]">
                      <div className="flex justify-between">
                        <span>Learning Areas:</span>
                        <span className="text-[var(--foreground)]">—</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Strands:</span>
                        <span className="text-[var(--foreground)]">—</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Outcomes:</span>
                        <span className="text-[var(--foreground)]">—</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
              <div className="mt-6 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Input
                    placeholder="Level code (e.g., PP1)"
                    value={newLevelCode}
                    onChange={(e) => setNewLevelCode(e.target.value)}
                  />
                  <Input
                    placeholder="Level name"
                    value={newLevelName}
                    onChange={(e) => setNewLevelName(e.target.value)}
                  />
                  <Button variant="outline" disabled={!newLevelCode || !newLevelName}>
                    Add Level
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Senior School Pathways View */}
        {activeView === "pathways" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Senior School Pathways</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {PATHWAYS.map((p) => (
                  <Card key={p.code} className="p-4 text-center">
                    <div className="flex flex-col items-center justify-center py-4">
                      <Badge variant="secondary" className="mb-2">
                        {p.code}
                      </Badge>
                      <p className="text-sm font-bold text-[var(--foreground)] mb-1">
                        {p.label}
                      </p>
                      <p className="text-xs text-[var(--muted-foreground)] text-center">
                        {p.desc}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Learning Areas View */}
        {activeView === "learning-areas" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Learning Areas</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border)]">
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Area Code
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Area Name
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Level
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Compulsory
                      </th>
                      <th className="pb-2 text-[var(--muted-foreground)] font-medium">
                        Lessons/Week
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-[var(--border)]/50">
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--foreground)]">No learning areas configured</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                      <td className="py-3 text-[var(--muted-foreground)]">—</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-6 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Input
                    placeholder="Area code (e.g., MATH)"
                    value={newAreaCode}
                    onChange={(e) => setNewAreaCode(e.target.value)}
                  />
                  <Input
                    placeholder="Area name"
                    value={newAreaName}
                    onChange={(e) => setNewAreaName(e.target.value)}
                  />
                  <Input placeholder="Level (e.g., G4-G6)" />
                  <Input type="number" placeholder="Lessons/week" />
                  <Button variant="outline" disabled={!newAreaCode || !newAreaName}>
                    Add Area
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Learning Outcomes View */}
        {activeView === "outcomes" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Learning Outcomes</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <p className="text-[var(--muted-foreground)] text-sm">
                Learning outcomes define what learners should know, understand,
                and be able to do at each strand/sub-strand level.
              </p>
              <div className="mt-6 space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Textarea
                    placeholder="Outcome text..."
                    rows={3}
                  />
                  <Input
                    placeholder="Outcome code (e.g., LO_MATH_01)"
                  />
                  <Button variant="outline">Add Outcome</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
