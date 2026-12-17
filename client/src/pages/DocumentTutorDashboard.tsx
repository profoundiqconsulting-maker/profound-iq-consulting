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
import { Loader2 } from "lucide-react";
import {
  FileText,
  BookOpen,
  ShieldCheck,
  Clock,
  List,
} from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { DocumentUpload } from "@/components/DocumentUpload";
import { DocumentList } from "@/components/DocumentList";
import { DocumentQA } from "@/components/DocumentQA";

export default function DocumentTutorDashboard() {
  const { user, isAuthenticated, loading: authLoading } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const [activeView, setActiveView] = useState("upload");
  const [selectedDocument, setSelectedDocument] = useState<any>(null);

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
              Upload documents and ask questions with AI-powered RAG.
              Get summaries, key points, flashcards, and practice questions
              with source citations.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="brand"
              onClick={() => setActiveView("upload")}
              className="flex items-center gap-2"
            >
              <FileText className="h-4 w-4" />
              Upload Document
            </Button>
          </div>
        </div>

        <Separator />

        {activeView === "upload" && (
          <div className="space-y-6">
            <DocumentUpload
              onUploadComplete={(doc) => {
                setSelectedDocument(doc);
                setActiveView("qa");
              }}
            />
            <DocumentList
              onDocumentSelect={(doc) => {
                setSelectedDocument(doc);
                setActiveView("qa");
              }}
            />
          </div>
        )}

        {activeView === "qa" && selectedDocument && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedDocument(null);
                    setActiveView("upload");
                  }}
                >
                  ← Back to Documents
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-[10px]">
                  {selectedDocument.fileType.toUpperCase()}
                </Badge>
                <Badge
                  variant={
                    selectedDocument.isReady
                      ? "default"
                      : selectedDocument.processingStatus === "failed"
                      ? "destructive"
                      : "secondary"
                  }
                  className="text-[10px] px-2 py-1"
                >
                  {selectedDocument.processingStatus}
                </Badge>
              </div>
            </div>
            <DocumentQA
              documentId={selectedDocument.documentId}
              documentName={selectedDocument.filename}
              documentType={selectedDocument.fileType}
            />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
