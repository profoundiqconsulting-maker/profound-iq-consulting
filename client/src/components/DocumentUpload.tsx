"use client";

import { useState } from "react";
import { Upload, Loader2, FileText, ShieldCheck, Trash2 } from "lucide-react";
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
  uploadDocument,
  type DocumentUploadResponse,
} from "@/lib/ai";

interface DocumentUploadProps {
  institutionId?: number;
  collectionId?: number;
  courseSlug?: string;
  onUploadComplete?: (document: any) => void;
  className?: string;
}

export function DocumentUpload({
  institutionId,
  collectionId,
  courseSlug,
  onUploadComplete,
  className,
}: DocumentUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState<DocumentUploadResponse | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadDocument(file, institutionId, collectionId, courseSlug);
      setResult(res);
      if (res.success && onUploadComplete) {
        onUploadComplete(res);
      }
    } catch (err) {
      setResult({
        success: false,
        stage: "error",
        errors: [err instanceof Error ? err.message : "Upload failed"],
      });
    } finally {
      setUploading(false);
    }
  };

  const getFileTypeIcon = (fileType: string) => {
    switch (fileType) {
      case "pdf":
      case "docx":
      case "txt":
      case "pptx":
        return <FileText className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const buttonContent = uploading ? (
    <>
      <Loader2 className="h-4 w-4 animate-spin mr-2" />
      Processing...
    </>
  ) : (
    "Upload Document"
  );

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Upload Document</CardTitle>
        <CardDescription>
          Upload PDF, DOCX, or TXT files for AI-powered document tutoring
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {!result && (
          <div className="space-y-3">
            <div
              className="flex items-center gap-3 p-4 rounded-xl border-2 border-[var(--border)]/50 hover:border-[var(--brand)]/50 bg-[var(--muted)]/20 cursor-pointer transition"
              onClick={() => document.getElementById("file-input")?.click()}
            >
              <Upload className="h-6 w-6 text-[var(--muted-foreground)]" />
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">
                  Choose a document
                </p>
                <p className="text-[10px] text-[var(--muted-foreground)]">
                  PDF, DOCX, TXT (max 50 MB)
                </p>
              </div>
            </div>
            <input
              id="file-input"
              type="file"
              accept=".pdf,.docx,.txt,.pptx"
              className="hidden"
              onChange={handleFileChange}
            />
            {file && (
              <div className="flex items-center gap-3 p-3 rounded-xl border border-[var(--brand)]/50 bg-[var(--brand)]/10">
                {getFileTypeIcon(file.type || file.name.split(".").pop() || "")}
                <div className="flex-1">
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {file.name}
                  </p>
                  <p className="text-[10px] text-[var(--muted-foreground)]">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <button
                  onClick={() => {
                    setFile(null);
                    setResult(null);
                  }}
                  className="p-1 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
                  title="Remove file"
                >
                  <ShieldCheck className="h-4 w-4 text-[var(--muted-foreground)]" />
                </button>
              </div>
            )}
            <Button
              onClick={handleUpload}
              disabled={uploading || !file}
              variant="brand"
              className="w-full"
            >
              {buttonContent}
            </Button>
          </div>
        )}
        {result && (
          <div className="space-y-3">
            <div
              className={`p-3 rounded-xl ${
                result.success
                  ? "bg-green-50/50 border border-green-100"
                  : "bg-red-50/50 border border-red-100"
              }`}
            >
              <div className="flex items-start gap-3">
                {result.success ? (
                  <ShieldCheck className="h-5 w-5 text-green-600 mt-0.5" />
                ) : (
                  <ShieldCheck className="h-5 w-5 text-red-600 mt-0.5" />
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">
                    {result.success
                      ? "Document uploaded successfully"
                      : "Upload failed"}
                  </p>
                  <p className="text-[10px] text-[var(--muted-foreground)]">
                    {result.errors?.join(", ") || ""}
                  </p>
                </div>
              </div>
            </div>
            {result.document_upload_id && (
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                <div className="p-2 rounded bg-[var(--muted)]/50">
                  <span className="block text-[var(--muted-foreground)]">
                    Document ID
                  </span>
                  <span className="block text-[var(--foreground)] font-mono">
                    {result.document_upload_id}
                  </span>
                </div>
                <div className="p-2 rounded bg-[var(--muted)]/50">
                  <span className="block text-[var(--muted-foreground)]">
                    Chunks
                  </span>
                  <span className="block text-[var(--foreground)] font-mono">
                    {result.total_chunks ?? 0}
                  </span>
                </div>
              </div>
            )}
            {result.processing_status && (
              <Badge
                variant={
                  result.processing_status === "ready"
                    ? "default"
                    : result.processing_status === "failed"
                    ? "destructive"
                    : "secondary"
                }
                className="text-[10px] px-2 py-1"
              >
                {result.processing_status}
              </Badge>
            )}
            <Button
              onClick={() => setResult(null)}
              variant="outline"
              size="sm"
            >
              Upload Another
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
