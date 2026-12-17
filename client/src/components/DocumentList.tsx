"use client";

import { useEffect, useState } from "react";
import { List, Loader2, BookOpen, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  listDocuments,
  deleteDocument,
  type DocumentInfo,
} from "@/lib/ai";

interface DocumentListProps {
  institutionId?: number;
  onDocumentSelect?: (document: DocumentInfo) => void;
  className?: string;
}

export function DocumentList({
  institutionId,
  onDocumentSelect,
  className,
}: DocumentListProps) {
  const [documents, setDocuments] = useState<DocumentInfo[]>([]);
  const [loading, setLoading] = useState(true);

  const loadDocuments = async () => {
    try {
      const docs = await listDocuments(institutionId);
      setDocuments(docs);
    } catch {
      setDocuments([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, [institutionId]);

  const handleDelete = async (e: React.MouseEvent, documentId: number) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this document?")) {
      await deleteDocument(documentId);
      setDocuments((prev) => prev.filter((d) => d.documentId !== documentId));
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4">
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Your Documents</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-2">
        {documents.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <List className="h-8 w-8 text-[var(--muted-foreground)] mb-2" />
            <p className="text-sm text-[var(--muted-foreground)]">
              No documents uploaded yet
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {documents.map((doc) => (
              <div
                key={doc.documentId}
                onClick={() => onDocumentSelect?.(doc)}
                className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer transition"
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <BookOpen className="h-5 w-5 text-[var(--muted-foreground)]" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--foreground)] truncate">
                      {doc.filename}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {doc.fileType.toUpperCase()} •
                      {(doc.fileSize / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      doc.isReady
                        ? "default"
                        : doc.processingStatus === "failed"
                        ? "destructive"
                        : "secondary"
                    }
                    className="text-[10px] px-2 py-1"
                  >
                    {doc.processingStatus}
                  </Badge>
                  <button
                    onClick={(e) => handleDelete(e, doc.documentId)}
                    className="p-1 hover:bg-[var(--muted)]/50 rounded rounded-[6px] transition"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4 text-[var(--muted-foreground)]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
