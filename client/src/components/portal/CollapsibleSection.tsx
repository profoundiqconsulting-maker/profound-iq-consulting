/* Profound IQ — Collapsible Section */
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/card";

export function CollapsibleSection({ title, children, defaultOpen = false }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Card className="mt-4 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex w-full items-center justify-between p-4 text-left"
        aria-expanded={open}
        aria-controls={`section-${title.replace(/\s/g, "-")}`}
      >
        <span className="font-semibold text-[#16243d]">{title}</span>
        {open ? <ChevronDown className="h-4 w-4 text-[#4a566a]" /> : <ChevronRight className="h-4 w-4 text-[#4a566a]" />}
      </button>
      {open && (
        <div id={`section-${title.replace(/\s/g, "-")}`} className="border-t border-[#16243d]/10 p-4">
          {children}
        </div>
      )}
    </Card>
  );
}

