"use client";

import { useState } from "react";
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
  generateSalesPage,
  setCommercialSettings,
  getCommercialSettings,
  type SalesPageRequest,
  type SalesPageResponse,
  type CommercialSettingsRequest,
} from "@/lib/ai";

interface SalesPageGeneratorProps {
  projectId: number;
  className?: string;
}

export function SalesPageGenerator({ projectId, className }: SalesPageGeneratorProps) {
  const [salesPage, setSalesPage] = useState<SalesPageResponse | null>(null);
  const [generating, setGenerating] = useState(false);
  const [commercialSettings, setCommercialSettingsState] = useState<CommercialSettingsResponse | null>(null);
  const [loading, setLoading] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    try {
      const result = await getCommercialSettings(projectId);
      setCommercialSettingsState(result);
    } catch {
      setCommercialSettingsState(null);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateSalesPage({ project_id: projectId });
      setSalesPage(result);
    } catch (err) {
      console.error("Failed to generate sales page:", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleSaveSettings = async (payload: CommercialSettingsRequest) => {
    try {
      const result = await setCommercialSettings(payload);
      setCommercialSettingsState(result);
    } catch (err) {
      console.error("Failed to save commercial settings:", err);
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
        <CardTitle className="text-sm font-semibold">Commercialization</CardTitle>
        <CardDescription className="text-[10px]">
          Configure pricing, generate sales page, and set up marketing for your course.
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-0 space-y-4">
        {/* Commercial Settings Form */}
        <div className="space-y-3">
          <CardHeader>
            <CardTitle className="text-xs font-medium">Pricing & Availability</CardTitle>
          </CardHeader>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[10px] text-[var(--muted-foreground)]">Price</label>
              <input
                type="number"
                defaultValue={commercialSettings?.price || 0}
                className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-[var(--muted-foreground)]">Currency</label>
              <select
                defaultValue={commercialSettings?.currency || "KES"}
                className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
              >
                <option>KES</option>
                <option>USD</option>
                <option>EUR</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-[var(--muted-foreground)]">Promotional Price</label>
              <input
                type="number"
                defaultValue={commercialSettings?.promotional_price || ""}
                className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                defaultChecked={commercialSettings?.free_preview || false}
                className="rounded border-[var(--border)] bg-[var(--input)] text-[var(--brand)] focus:ring-[var(--brand)]"
              />
              <label className="text-[10px] text-[var(--muted-foreground)]">Free Preview</label>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                defaultChecked={commercialSettings?.certificate_eligible || false}
                className="rounded border-[var(--border)] bg-[var(--input)] text-[var(--brand)] focus:ring-[var(--brand)]"
              />
              <label className="text-[10px] text-[var(--muted-foreground)]">Certificate Eligible</label>
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-[var(--muted-foreground)]">Coupon Code</label>
            <input
              type="text"
              defaultValue={commercialSettings?.coupon_code || ""}
              className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-[var(--muted-foreground)]">Visibility</label>
            <select
              defaultValue={commercialSettings?.visibility || "public"}
              className="w-full px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--input)] text-[var(--foreground)] text-xs"
            >
              <option>public</option>
              <option>private</option>
              <option>institution</option>
              <option>hidden</option>
            </select>
          </div>
        </div>

        <Separator />

        {/* Sales Page Generation */}
        <div className="space-y-3">
          <CardHeader>
            <CardTitle className="text-xs font-medium">AI Sales Page Generator</CardTitle>
          </CardHeader>
          <Button
            variant="brand"
            onClick={handleGenerate}
            disabled={generating}
            className="w-full"
          >
            {generating ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                Generating Sales Page...
              </>
            ) : (
              "Generate Sales Page Content"
            )}
          </Button>
        </div>

        {salesPage && (
          <div className="space-y-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-xs font-medium">Generated Sales Page</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                <div className="space-y-1">
                  <label className="text-[10px] text-[var(--muted-foreground)]">Course Description</label>
                  <p className="text-xs text-[var(--foreground)]">
                    {salesPage.course_description}
                  </p>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[var(--muted-foreground)]">Course Benefits</label>
                  <ul className="text-xs text-[var(--muted-foreground)] space-y-1 list-disc list-inside">
                    {salesPage.course_benefits.map((b, i) => (
                      <li key={i}>{typeof b === "string" ? b : JSON.stringify(b)}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-[var(--muted-foreground)]">SEO Metadata</label>
                  <pre className="text-[9px] overflow-x-auto font-mono text-[var(--muted-foreground)] bg-[var(--muted)]/10 p-2 rounded">
                    {JSON.stringify(salesPage.seo_metadata, null, 2)}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

type CommercialSettingsResponse = {
  setting_id: number;
  project_id: number;
  price: number;
  currency: string;
  promotional_price?: number;
  coupon_code?: string;
  coupon_discount_percent?: number;
  free_preview: boolean;
  free_preview_lessons: number;
  access_duration_days?: number;
  subscription_eligible: boolean;
  certificate_eligible: boolean;
  visibility: string;
  sales_page_content: Record<string, unknown>;
  marketing_copy: Record<string, unknown>;
  seo_metadata: Record<string, unknown>;
  faq_content: Array<Record<string, unknown>>;
  email_campaign_drafts: Array<Record<string, unknown>>;
  preview_lesson_ids: number[];
  created_at: string;
  updated_at: string;
};
