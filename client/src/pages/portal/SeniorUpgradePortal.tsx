/* Profound IQ — Senior Portal Upgrade to Student Portal (Milestone 8) */
import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowRight,
  Globe,
  CheckCircle2,
  ShieldAlert,
  GraduationCap,
} from "lucide-react";

export default function SeniorUpgradePortal() {
  const { user } = useAuth();
  const [upgraded, setUpgraded] = useState(false);
  const [gating, setGating] = useState<{ ok: boolean; msg?: string } | null>(
    null
  );

  const milestones = trpc.unipath.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const autoCompleteFreeMilestone = trpc.unipath.autoCompleteFreeMilestone.useMutation({
    onSuccess: () => {
      void trpc.useUtils().unipath.list.invalidate();
    },
  });

  useEffect(() => {
    const data = milestones.data ?? [];
    const m7 = data.find(m => m.milestone === 7);
    const m8 = data.find(m => m.milestone === 8);

    if (m8?.status === "completed") {
      setGating({ ok: true, msg: "Already completed." });
      return;
    }
    if (!m7 || m7.status !== "completed") {
      setGating({
        ok: false,
        msg: "Complete Feedback & Evaluation (Milestone 7) before upgrading to the University/College Student portal.",
      });
      return;
    }
    setGating({ ok: true });
  }, [milestones.data]);

  const handleUpgrade = () => {
    autoCompleteFreeMilestone.mutate({ milestone: 8 });
    setUpgraded(true);
  };

  if (!gating) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#c9a34e]" />
      </div>
    );
  }

  if (!gating.ok) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
                <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 text-center">
            <ShieldAlert className="h-10 w-10 mx-auto text-[#c0392b] mb-4" />
            <h2 className="text-xl font-bold text-[#16243d] mb-2">
              Upgrade Locked
            </h2>
            <p className="text-[#4a566a] mb-6">{gating.msg}</p>
            <Link
              href="/portal/senior/feedback-evaluation"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]"
            >
              Go to Feedback &amp; Evaluation <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  if (gating.msg === "Already completed.") {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
                <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 text-center border-[#2d6a4f] bg-[#2d6a4f]/10">
            <CheckCircle2 className="h-10 w-10 mx-auto text-[#2d6a4f] mb-4" />
            <h2 className="text-xl font-bold text-[#16243d] mb-2">
              Portal Upgraded
            </h2>
            <p className="text-[#4a566a] mb-6">
              Your account has been upgraded to the University/College Student
              portal. You now have continued access to higher education
              resources, career tools, and alumni networking.
            </p>
            <Link
              href="/portal/senior"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]"
            >
              Back to Roadmap <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
            <main className="container mx-auto px-4 py-8 sm:px-6 max-w-3xl">
        <Link
          href="/portal/senior/feedback-evaluation"
          className="inline-flex items-center gap-2 text-sm text-[#16243d] hover:text-[#c9a34e] mb-6"
        >
          <ArrowRight className="h-4 w-4 rotate-180" /> Back to Feedback &amp;
          Evaluation
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
              <Globe className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#16243d]">
                Upgrade to Student Portal
              </h1>
              <p className="text-xs text-[#4a566a]">
                Milestone 8 of 8 &middot; University &amp; College Access
              </p>
            </div>
          </div>

          <p className="text-[#4a566a] mb-6">
            Complete your UniPath journey by upgrading to the University/College
            Student portal. This gives you continued access to higher education
            resources, career planning tools, programme tracking, and alumni
            networking beyond senior school.
          </p>

          {!upgraded ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/30 p-5">
                <div className="flex items-center gap-3 mb-3">
                  <GraduationCap className="h-5 w-5 text-[#c9a34e]" />
                  <h3 className="font-semibold text-[#16243d]">
                    University &amp; College Portal
                  </h3>
                </div>
                <ul className="space-y-2 text-sm text-[#4a566a]">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#2d6a4f]" />
                    Continued access to higher education resources
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#2d6a4f]" />
                    Career planning and programme tracking tools
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#2d6a4f]" />
                    Alumni networking and community
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-[#2d6a4f]" />
                    Personalised university transition support
                  </li>
                </ul>
              </div>

              <Button
                onClick={handleUpgrade}
                disabled={autoCompleteFreeMilestone.isPending}
                className="w-full bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] py-4 text-lg font-semibold"
              >
                {autoCompleteFreeMilestone.isPending
                  ? "Upgrading…"
                  : "Upgrade to University/College Student Portal"}
              </Button>
            </div>
          ) : (
            <div className="rounded-lg border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-6">
              <CheckCircle2 className="h-8 w-8 mx-auto text-[#2d6a4f] mb-4" />
              <h2 className="text-xl font-bold text-[#16243d] text-center mb-2">
                Upgrade Complete
              </h2>
              <p className="text-[#4a566a] text-center mb-6">
                Your account is now upgraded to the University/College Student
                portal. Welcome to the next stage of your journey.
              </p>
              <Link
                href="/portal/senior"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]"
              >
                Back to Roadmap <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

