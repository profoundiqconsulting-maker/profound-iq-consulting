/* SectionRenderer — renders a DB-driven lesson section (heading/body/callout).
 */
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface SectionRendererProps {
  section: {
    id: number;
    heading: string;
    body: string;
    callout: string | null;
    position: number;
  };
}

export default function SectionRenderer({ section }: SectionRendererProps) {
  return (
    <div className="space-y-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">{section.heading}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-[var(--fg)] leading-relaxed">{section.body}</p>
        </CardContent>
      </Card>
      {section.callout && (
        <Card className="border-[#16243d]/20 bg-[#fff]">
          <CardHeader>
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-[var(--fg-muted)]">
              Key point
            </CardTitle>
          </CardHeader>
          <CardDescription className="text-sm">{section.callout}</CardDescription>
        </Card>
      )}
    </div>
  );
}
