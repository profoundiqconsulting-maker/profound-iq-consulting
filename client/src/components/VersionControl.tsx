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
import {
  getPublishingHistory,
  createNewVersion,
  type NewVersionRequest,
} from "@/lib/ai";

interface VersionControlProps {
  projectId: number;
  className?: string;
}

export function VersionControl({ projectId, className }: VersionControlProps) {
  const [history, setHistory] = useState<Array<{
    publishing_id: number;
    course_slug: string;
    version: string;
    is_active: boolean;
    is_published: boolean;
    published_by_open_id?: string;
    published_at?: string;
    approved_by_open_id?: string;
    approved_at?: string;
    content_snapshot: unknown;
    versions: Array<{
      version: string;
      change_summary?: string;
      changed_by_open_id: string;
      changed_at: string;
      is_frozen: boolean;
    }>;
  }>>([]);
  const [loading, setLoading] = useState(false);
  const [newVersion, setNewVersion] = useState("");
  const [changeSummary, setChangeSummary] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadHistory();
  }, [projectId]);

  const loadHistory = async () => {
    setLoading(true);
    try {
      const result = await getPublishingHistory(projectId);
      setHistory(result);
    } catch (err) {
      console.error("Failed to load publishing history:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateVersion = async () => {
    if (!newVersion.trim() || !changeSummary.trim()) return;
    setCreating(true);
    try {
      const payload: NewVersionRequest = {
        project_id: projectId,
        version: newVersion.trim(),
        change_summary: changeSummary.trim(),
      };
      await createNewVersion(payload);
      setNewVersion("");
      setChangeSummary("");
      await loadHistory();
    } catch (err) {
      console.error("Failed to create version:", err);
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4 flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="h-3 w-3 rounded-full animate-pulse bg-[var(--muted)]" />
            <span className="text-xs text-[var(--muted-foreground)]">Loading versions...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Version Control</CardTitle>
        <CardDescription className="text-[10px]">
          Maintain course versions. Published versions are frozen and cannot be
          silently modified for existing learners.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {/* Create New Version */}
        <div className="space-y-3">
          <CardHeader>
            <CardTitle className="text-xs font-medium">Create New Version</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="e.g., 1.1, 2.0"
              value={newVersion}
              onChange={(e) => setNewVersion(e.target.value)}
              className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
            />
            <input
              type="text"
              placeholder="Change summary"
              value={changeSummary}
              onChange={(e) => setChangeSummary(e.target.value)}
              className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
            />
          </div>
          <Button
            variant="outline"
            onClick={handleCreateVersion}
            disabled={creating || !newVersion.trim() || !changeSummary.trim()}
            className="w-full text-[10px] px-3 py-2"
          >
            {creating ? "Creating..." : "Create Version"}
          </Button>
        </div>

        <Separator />

        {/* Version History */}
        <div className="space-y-2">
          <CardHeader>
            <CardTitle className="text-xs font-medium">Publishing History</CardTitle>
          </CardHeader>
          {history.length === 0 ? (
            <div className="text-center py-4 text-[var(--muted-foreground)]">
              No published versions yet. Publish your course first.
            </div>
          ) : (
            <div className="space-y-1">
              {history.map((h) => (
                <div
                  key={h.publishing_id}
                  className="p-3 rounded-lg border border-[var(--border)]/50 bg-[var(--muted)]/10"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-xs font-medium ${
                        h.is_active ? "text-[var(--brand)]" : "text-[var(--foreground)]"
                      }`}
                    >
                      Version {h.version}
                    </span>
                    <Badge
                      variant={h.is_published ? "default" : "secondary"}
                      className="text-[9px] px-2 py-1"
                    >
                      {h.is_published ? "Published" : "Draft"}
                    </Badge>
                    <Badge
                      variant={h.is_active ? "default" : "outline"}
                      className="text-[9px] px-2 py-1"
                    >
                      {h.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-[9px] text-[var(--muted-foreground)] mb-2">
                    Slug: {h.course_slug}
                  </p>
                  {h.versions.length > 0 && (
                    <div className="space-y-1">
                      <p className="text-[9px] font-medium text-[var(--muted-foreground)]">
                        Version History
                      </p>
                      {h.versions.map((v, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 pl-2 text-[9px]"
                        >
                          <span
                            className={`text-xs font-medium ${
                              v.is_frozen ? "text-[var(--muted-foreground)]" : "text-[var(--foreground)]"
                            }`}
                          >
                            {v.version}
                          </span>
                          <span className="text-[var(--muted-foreground)]">
                            {v.change_summary || "No summary"}
                          </span>
                          {v.is_frozen && (
                            <Badge variant="outline" className="text-[8px] px-1 py-0.5">
                              Frozen
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  <p className="text-[9px] text-[var(--muted-foreground)]">
                    Published {h.published_at?.slice(0, 10) || "N/A"}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="pt-3 border-t border-[var(--border)]/50">
          <p className="text-[9px] text-[var(--muted-foreground)]">
            Note: Once a version is published (frozen), it cannot be modified.
            Changes to published content require creating a new version, which
            does not affect existing learners enrolled in the frozen version.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
