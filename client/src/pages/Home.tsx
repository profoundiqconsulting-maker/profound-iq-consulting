import { useState } from "react";
import { ArrowRight, GraduationCap, BriefcaseBusiness, Building2, ChevronRight } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Button } from "@/components/ui/button";
import { CTABand } from "@/components/CTABand";
import { SIGNUP_GROUPS, PORTAL_CONFIG, type PortalTier } from "@/lib/portalConfig";
import { Link } from "wouter";

const GROUP_ICONS = {
  student: GraduationCap,
  professional: BriefcaseBusiness,
  organisation: Building2,
};

export default function Home() {
  const [selectedGroup, setSelectedGroup] = useState<"student" | "professional" | "organisation" | null>(null);
  const [selectedPortal, setSelectedPortal] = useState<PortalTier | null>(null);

  const selectedGroupConfig = SIGNUP_GROUPS.find(g => g.id === selectedGroup);

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteNavigation variant="public" hideSignup />

      {/* Hero — single decision point */}
      <section className="relative overflow-hidden bg-[#101d35] text-white">
        <div className="container mx-auto px-4 py-16 sm:py-24 text-center">
          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
            Evidence-based assessment.<br />
            <span className="text-[#d5b45f]">AI-powered learning.</span>
          </h1>
          <p className="mt-4 text-lg text-[#e1e7f0]/80 max-w-2xl mx-auto">
            Choose your path. Get started in under 60 seconds.
          </p>

          {/* Three sign-up options */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
            {SIGNUP_GROUPS.map(group => {
              const Icon = GROUP_ICONS[group.id];
              const isSelected = selectedGroup === group.id;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => {
                    setSelectedGroup(group.id);
                    setSelectedPortal(null);
                  }}
                  className={`group relative flex flex-col items-center gap-4 rounded-2xl border-2 p-6 sm:p-8 transition-all duration-200 ${
                    isSelected
                      ? "border-[#d5b45f] bg-[#d5b45f]/10 shadow-lg shadow-[#d5b45f]/10"
                      : "border-white/20 bg-white/5 hover:border-[#d5b45f]/50 hover:bg-white/10"
                  }`}
                >
                  <div className={`flex h-14 w-14 items-center justify-center rounded-2xl transition-colors ${
                    isSelected ? "bg-[#d5b45f] text-[#101d35]" : "bg-white/10 text-[#d5b45f] group-hover:bg-[#d5b45f]/20"
                  }`}>
                    <Icon size={28} />
                  </div>
                  <div className="text-center">
                    <h3 className="text-xl font-bold">{group.label}</h3>
                    <p className="mt-1 text-sm text-[#e1e7f0]/70">{group.description}</p>
                  </div>
                  {isSelected && (
                    <div className="absolute top-3 right-3 h-3 w-3 rounded-full bg-[#d5b45f]" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Portal selection (expands from selected group) */}
          {selectedGroupConfig && (
            <div className="mt-8 max-w-4xl mx-auto animate-in fade-in-0 slide-in-from-top-4 duration-300">
              <p className="text-sm text-[#e1e7f0]/60 mb-4">
                Select your specific portal:
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {selectedGroupConfig.portals.map(portalId => {
                  const portal = PORTAL_CONFIG[portalId];
                  const isSelected = selectedPortal === portalId;
                  return (
                    <button
                      key={portalId}
                      type="button"
                      onClick={() => setSelectedPortal(portalId)}
                      className={`flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-all ${
                        isSelected
                          ? "bg-[#d5b45f] text-[#101d35]"
                          : "bg-white/10 text-white hover:bg-white/20"
                      }`}
                    >
                      <span>{portal.icon}</span>
                      {portal.label}
                    </button>
                  );
                })}
              </div>

              {/* Sign-up CTA */}
              {selectedPortal && (
                <div className="mt-6 animate-in fade-in-0 slide-in-from-top-2 duration-200">
                  <Link
                    href={`/auth?mode=register&portal=${selectedPortal}&returnTo=${encodeURIComponent(PORTAL_CONFIG[selectedPortal].routes[0].path)}`}
                  >
                    <Button
                      size="xl"
                      className="h-14 bg-[#d5b45f] px-8 text-[#101d35] hover:bg-[#e3c778] font-bold"
                    >
                      Get started with {PORTAL_CONFIG[selectedPortal].label}
                      <ArrowRight size={18} className="ml-2" />
                    </Button>
                  </Link>
                  <p className="mt-3 text-xs text-[#e1e7f0]/50">
                    Already have an account?{" "}
                    <Link href="/auth?mode=login" className="underline hover:text-[#d5b45f]">
                      Sign in
                    </Link>
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Portal features preview */}
      {selectedPortal && (
        <section className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-bold text-[#16243d]">
              {PORTAL_CONFIG[selectedPortal].label}
            </h2>
            <p className="mt-2 text-[#4a566a]">
              {PORTAL_CONFIG[selectedPortal].description}
            </p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
              {PORTAL_CONFIG[selectedPortal].routes.map(route => (
                <div
                  key={route.path}
                  className="rounded-xl border border-[#16243d]/10 bg-white/70 p-4 text-center"
                >
                  <p className="text-sm font-semibold text-[#16243d]">{route.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CTABand
        headline="Ready to start your journey?"
        subhead="Choose your path and get started in under 60 seconds."
        primaryLabel="Get started"
        primaryHref={
          selectedPortal
            ? `/auth?mode=register&portal=${selectedPortal}&returnTo=${encodeURIComponent(PORTAL_CONFIG[selectedPortal].routes[0].path)}`
            : "/auth?mode=register"
        }
        secondaryLabel="Learn more"
        secondaryHref="/about"
      />
    </div>
  );
}