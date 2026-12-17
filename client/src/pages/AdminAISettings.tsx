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
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/ui/toggle-group";
import DashboardLayout from "@/components/DashboardLayout";

export default function AdminAISettings() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [tier, setTier] = useState("basic");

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

  const features = [
    { key: "ai_tutor", label: "AI Personal Tutor", enabled: true },
    { key: "lesson_generator", label: "AI Lesson Generator", enabled: true },
    { key: "document_tutor", label: "AI Document Tutor", enabled: false },
    { key: "assessment_engine", label: "AI Assessment Engine", enabled: false },
    { key: "adaptive_learning", label: "Adaptive Learning", enabled: false },
    { key: "study_planner", label: "Study Planner", enabled: true },
    { key: "gamification", label: "Gamification", enabled: false },
    { key: "analytics", label: "AI Analytics", enabled: false },
  ];

  return (
    <DashboardLayout title="Institutional Management">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              Institutional Management
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Manage AI feature flags, subscription tier, and branding for your
              institution.
            </p>
          </div>
          <Button variant="brand">Save Settings</Button>
        </div>

        <Separator />

        {/* Institution Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">Institution Details</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-4">
            <div className="space-y-2">
              <label className="text-sm text-[var(--muted-foreground)]">Institution Name</label>
              <Input placeholder="e.g., Nairobi High School" />
            </div>
            <div className="space-y-2">
              <label className="text-sm text-[var(--muted-foreground)]">Domain</label>
              <Input placeholder="e.g., school.ac.ke" />
            </div>
            <ToggleGroup
              type="single"
              value={tier}
              onValueChange={(val) => setTier(val ?? "basic")}
            >
              <ToggleGroupItem value="basic">Basic</ToggleGroupItem>
              <ToggleGroupItem value="professional">Professional</ToggleGroupItem>
              <ToggleGroupItem value="enterprise">Enterprise</ToggleGroupItem>
            </ToggleGroup>
          </CardContent>
        </Card>

        {/* AI Feature Flags */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold">AI Features</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {features.map((feature) => (
              <div key={feature.key} className="flex items-center justify-between py-2 border-b border-[var(--border)]/50 last:border-0">
                <div>
                  <p className="text-sm text-[var(--foreground)]">
                    {feature.label}
                  </p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {feature.key.replace("_", " ")}
                  </p>
                </div>
                <Badge variant={feature.enabled ? "default" : "secondary"}>
                  {feature.enabled ? "On" : "Off"}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
