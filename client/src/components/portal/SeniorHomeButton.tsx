import { Link } from "wouter";
import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

export function SeniorHomeButton({
  iconOnly = false,
  className,
}: {
  iconOnly?: boolean;
  className?: string;
}) {
  if (iconOnly) {
    return (
      <Link
        href="/portal/senior?view=roadmap"
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-lg border border-[#16243d]/10 bg-white text-[#16243d] hover:bg-[#f7f3e8] transition-colors",
          className,
        )}
        aria-label="Home"
      >
        <Home className="h-4 w-4" />
      </Link>
    );
  }
  return (
    <Link
      href="/portal/senior?view=roadmap"
      className={cn(
        "inline-flex items-center gap-2 rounded-lg border border-[#16243d]/10 bg-white px-3 py-2 text-sm font-semibold text-[#16243d] hover:bg-[#f7f3e8] transition-colors",
        className,
      )}
    >
      <Home className="h-4 w-4" />
      Home
    </Link>
  );
}

