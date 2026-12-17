"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { List, Loader2, Plus } from "lucide-react";
import {
  createQuestionBank,
  listQuestionBanks,
  type QuestionBankResponse,
} from "@/lib/ai";

interface QuestionBankManagerProps {
  institutionId?: number;
  competencyId?: string;
  frameworkType?: string;
  className?: string;
}

export function QuestionBankManager({
  institutionId,
  competencyId,
  frameworkType,
  className,
}: QuestionBankManagerProps) {
  const [banks, setBanks] = useState<QuestionBankResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [newBankName, setNewBankName] = useState("");
  const [newCompetencyCode, setNewCompetencyCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadBanks();
  }, [frameworkType, competencyId]);

  const loadBanks = async () => {
    setLoading(true);
    try {
      const result = await listQuestionBanks(frameworkType, competencyId);
      setBanks(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load banks");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBankName.trim() || !newCompetencyCode.trim()) return;

    setLoading(true);
    try {
      const result = await createQuestionBank({
        framework_type: "CBE",
        competency_id: newCompetencyCode,
        competency_code: newCompetencyCode,
        bank_name: newBankName,
        institution_id: institutionId,
      });
      setBanks([result, ...banks]);
      setNewBankName("");
      setNewCompetencyCode("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create bank");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className={className}>
        <CardContent className="p-4 flex items-center justify-center">
          <Loader2 className="h-4 w-4 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="text-sm font-semibold">Question Banks</CardTitle>
      </CardHeader>
      <CardContent className="pt-0 space-y-3">
        <div className="flex items-end gap-2">
          <form onSubmit={handleCreateBank} className="flex gap-2">
            <Input
              placeholder="Bank name"
              value={newBankName}
              onChange={(e) => setNewBankName(e.target.value)}
            />
            <Input
              placeholder="Competency code"
              value={newCompetencyCode}
              onChange={(e) => setNewCompetencyCode(e.target.value)}
            />
            <Button type="submit" variant="brand" size="sm">
              <Plus className="h-4 w-4 mr-1" /> Create
            </Button>
          </form>
          {error && (
            <span className="text-[10px] text-red-500">{error}</span>
          )}
        </div>

        <div className="space-y-1">
          {banks.length === 0 ? (
            <div className="text-center py-4 text-[var(--muted-foreground)]">
              No question banks yet. Create one to get started.
            </div>
          ) : (
            banks.map((bank) => (
              <div
                key={bank.bank_id}
                className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)]/50 hover:bg-[var(--muted)]/20 cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <List className="h-4 w-4 text-[var(--muted-foreground)]" />
                  <div>
                    <p className="text-sm font-medium text-[var(--foreground)]">
                      {bank.bank_name}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {bank.competency_code} • {bank.question_count} questions
                    </p>
                  </div>
                </div>
                <Badge variant="secondary" className="text-[10px]">
                  {bank.framework_type}
                </Badge>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
