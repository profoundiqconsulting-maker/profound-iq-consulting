/* Profound IQ — Course Header with progress ring */
import { Link } from "wouter";
import { ArrowLeft, Share2, Download, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type CourseHeaderProps = {
  title: string;
  progress: number;
  onShare?: () => void;
  onDownload?: () => void;
  onAITutor?: () => void;
};

function ProgressRing({ value }: { value: number }) {
  const r = 16;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <svg width={40} height={40} className="shrink-0">
      <circle cx={20} cy={20} r={r} fill="none" stroke="rgba(22,36,61,.1)" strokeWidth={3} />
      <circle
        cx={20} cy={20} r={r} fill="none"
        stroke="#c9a34e" strokeWidth={3}
        strokeDasharray={c} strokeDashoffset={offset}
        strokeLinecap="round" transform="rotate(-90 20 20)"
        className="transition-all duration-500"
      />
      <text x={20} y={20} textAnchor="middle" dominantBaseline="central"
        className="text-[9px] font-bold fill-[#16243d]">
        {Math.round(value)}%
      </text>
    </svg>
  );
}

export function CourseHeader({ title, progress, onShare, onDownload, onAITutor }: CourseHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#16243d]/10 bg-white/95 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/courses" className="shrink-0 text-[#4a566a] hover:text-[#16243d] transition-colors">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="truncate text-sm font-bold text-[#16243d] sm:text-base">{title}</h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ProgressRing value={progress} />
          {onAITutor && (
            <Button variant="ghost" size="icon-sm" onClick={onAITutor} aria-label="Open AI Tutor">
              <Sparkles size={16} className="text-[#c9a34e]" />
            </Button>
          )}
          {onShare && (
            <Button variant="ghost" size="icon-sm" onClick={onShare} aria-label="Share course">
              <Share2 size={16} />
            </Button>
          )}
          {onDownload && (
            <Button variant="ghost" size="icon-sm" onClick={onDownload} aria-label="Download certificate">
              <Download size={16} />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

