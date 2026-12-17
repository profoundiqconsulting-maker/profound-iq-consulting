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

export default function DocumentTutor() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [collectionName, setCollectionName] = useState("");
  const [query, setQuery] = useState("");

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
    <DashboardLayout title="AI Document Tutor">
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[var(--foreground)]">
              AI Document Tutor
            </h1>
            <p className="text-[var(--muted-foreground)]">
              Upload course materials and ask questions. The AI tutor will answer
              based on your uploaded documents using retrieval-augmented generation.
            </p>
          </div>
          <Button variant="brand">Create Collection</Button>
        </div>

        <Separator />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Create Collection */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Document Collection</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--muted-foreground)]">Collection Name</label>
                  <Input
                    placeholder="e.g., Mathematics Course Materials"
                    value={collectionName}
                    onChange={(e) => setCollectionName(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  disabled={!collectionName.trim()}
                >
                  Create Collection
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Document Query */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Ask About Documents</CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-4">
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs text-[var(--muted-foreground)]">Question</label>
                  <Input
                    placeholder="e.g., What is the formula for quadratic equations?"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>
                <Button variant="outline" disabled={!query.trim()}>
                  Ask
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Collections List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-semibold">Your Collections</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-[var(--muted-foreground)] text-sm">
                No document collections yet. Create your first collection to get started.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
