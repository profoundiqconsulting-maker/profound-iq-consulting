/* Profound IQ Consulting — accessible social sharing rail for reports, certificates, and pages.
 * Only the four official brand networks are supported: Facebook, WhatsApp, TikTok, LinkedIn. */
import { Share2 } from "lucide-react";
import { SocialIcon } from "@/components/SocialMediaIcons";
import { Button } from "@/components/ui/button";

type SocialPlatform = "facebook" | "whatsapp" | "tiktok" | "linkedin";

export type { SocialPlatform };

type SocialSharingProps = {
  url: string;
  title: string;
  text?: string;
  summary?: string;
  image?: string;
  platforms?: SocialPlatform[];
  label?: string;
  className?: string;
  /** Compact dark-hero mode: "Share" label + icon-only buttons on one line. */
  compact?: boolean;
  onShare?: (platform: SocialPlatform) => void;
};

const copy = {
  label: "Share",
};

const platformMeta: Record<
  SocialPlatform,
  { label: string; icon: React.ReactNode }
> = {
  facebook: {
    label: "Facebook",
    icon: <SocialIcon platform="facebook" size={18} />,
  },
  whatsapp: {
    label: "WhatsApp",
    icon: <SocialIcon platform="whatsapp" size={18} />,
  },
  tiktok: {
    label: "TikTok",
    icon: <SocialIcon platform="tiktok" size={18} />,
  },
  linkedin: {
    label: "LinkedIn",
    icon: <SocialIcon platform="linkedin" size={18} />,
  },
};

export function SocialSharing({
  url,
  title,
  text,
  summary,
  platforms = ["facebook", "whatsapp", "tiktok", "linkedin"],
  label,
  className = "",
  compact = false,
  onShare,
}: SocialSharingProps) {
  const shareText = summary || text || title;

  const buildDestination = (platform: SocialPlatform): string => {
    const encodedUrl = encodeURIComponent(url);
    const encodedText = encodeURIComponent(shareText);
    switch (platform) {
      case "facebook":
        return `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`;
      case "whatsapp":
        return `https://wa.me/?text=${encodeURIComponent(`${shareText} ${url}`)}`;
      case "tiktok":
        return `https://www.tiktok.com/share/video?url=${encodedUrl}&text=${encodedText}`;
      case "linkedin":
        return `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`;
    }
  };

  const handleShare = (platform: SocialPlatform) => {
    onShare?.(platform);
    window.open(buildDestination(platform), "_blank", "noopener,noreferrer");
  };

  if (compact) {
    return (
      <div
        className={`flex items-center gap-2 ${className}`}
        aria-label={`${label ?? copy.label}: ${title}`}
      >
        <span className="flex shrink-0 items-center gap-1.5 text-[11px] font-black uppercase tracking-[.14em] text-white/80">
          <Share2 size={14} aria-hidden="true" /> {label ?? copy.label}
        </span>
        <div className="flex flex-nowrap items-center gap-1.5 overflow-x-auto">
          {platforms.map(platform => {
            const meta = platformMeta[platform];
            return (
              <Button
                key={platform}
                type="button"
                variant="outline"
                size="icon"
                onClick={() => handleShare(platform)}
                aria-label={`Share on ${meta.label}`}
                title={`Share on ${meta.label}`}
                className="shrink-0 border-white/30 bg-white/5 text-white hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]"
              >
                {meta.icon}
              </Button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`mt-7 border border-border bg-card p-3 shadow-sm transition-shadow duration-200 hover:shadow-md ${className}`}
      aria-label={`${label ?? copy.label}: ${title}`}
    >
      <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[.14em] text-foreground">
        <Share2 size={14} aria-hidden="true" /> {label ?? copy.label}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {platforms.map(platform => {
          const meta = platformMeta[platform];
          return (
            <Button
              key={platform}
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleShare(platform)}
              aria-label={`Share on ${meta.label}`}
              title={`Share on ${meta.label}`}
              className="border-border bg-transparent text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
            >
              {meta.icon} {meta.label}
            </Button>
          );
        })}
      </div>
    </div>
  );
}

