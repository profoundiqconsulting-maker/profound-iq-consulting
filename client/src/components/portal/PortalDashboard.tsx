/* Profound IQ — Portal Dashboard Template */
import { Link } from "wouter";
import { ArrowRight, BookOpen, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/BrandLogo";
import { SiteNavigation } from "@/components/SiteNavigation";
import { PORTAL_CONFIG, type PortalTier } from "@/lib/portalConfig";
import { PIQNavButtons } from "@/components/portal/PIQNavButton";

type PortalDashboardProps = {
  portal: PortalTier;
};

export function PortalDashboard({ portal }: PortalDashboardProps) {
  const config = PORTAL_CONFIG[portal];

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteNavigation variant="public" />
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#16243d]">
            {config.icon} {config.headline}
          </h1>
          <p className="mt-2 text-[#4a566a]">{config.subheadline}</p>
          <div className="mt-4">
            <Button
              textFit="fluid"
              className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b8923f]"
            >
              {config.cta}
            </Button>
          </div>
          {portal === "junior" ? (
            <div className="mt-3">
              <Button
                asChild
                variant="outline"
                textFit="fluid"
                className="border-[#c9a34e] text-[#5d4613] hover:bg-[#f7f3e8]"
              >
                <Link href="/portal/junior/KJSEASubjects">
                  <BookOpen size={16} aria-hidden="true" />
                  Update KJSEA Scores
                </Link>
              </Button>
            </div>
          ) : null}
        </div>

        {portal === "junior" ? (
          <div className="mb-8">
            <PIQNavButtons />
          </div>
        ) : null}

        {portal !== "junior" ? (
          <>
            <h2 className="mb-3 text-xl font-semibold text-[#16243d]">AI-Powered Features</h2>
            <ul className="mb-8 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {config.aiFeatures.map(f => (
                <li key={f} className="rounded-lg border border-[#16243d]/10 bg-white/70 p-3 text-sm text-[#4a566a]">
                  {f}
                </li>
              ))}
            </ul>

            <h2 className="mb-3 text-xl font-semibold text-[#16243d]">Portal Areas</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {config.routes.map(route => (
                <Link
                  key={route.path}
                  href={route.path}
                  className="group flex items-center justify-between rounded-xl border border-[#16243d]/10 bg-white/70 p-5 transition-colors hover:border-[#c9a34e]/50 hover:shadow-md"
                >
                  <span className="font-semibold text-[#16243d]">{route.label}</span>
                  <ArrowRight size={16} className="text-[#4a566a] group-hover:text-[#c9a34e] transition-colors" />
                </Link>
              ))}
            </div>

            <div className="mt-8 rounded-xl border border-[#16243d]/10 bg-[#f7f3e8]/50 p-6 text-center">
              <Lock size={24} className="mx-auto mb-2 text-[#c9a34e]" />
              <p className="text-sm text-[#4a566a]">
                Full portal content coming soon. Your account and progress are being set up.
              </p>
            </div>
          </>
        ) : null}
      </main>
    </div>
  );
}

