/* Profound IQ — Senior Portal UniPath Mentorship (Milestone 7) */
import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Award, ArrowRight, CheckCircle2, ShieldAlert } from "lucide-react";

export default function UniPathMentorship() {
  const { user } = useAuth();
  const [gating, setGating] = useState<{ ok: boolean; msg?: string } | null>(
    null
  );

  const milestones = trpc.unipath.list.useQuery(undefined, {
    enabled: Boolean(user),
    retry: false,
  });
  const completeMilestone = trpc.unipath.completeMilestone.useMutation({
    onSuccess: () => {
      setGating({ ok: true, msg: "Certificate awarded. Well done!" });
    },
  });

  useEffect(() => {
    const data = milestones.data ?? [];
    const m6 = data.find(m => m.milestone === 6);
    const m7 = data.find(m => m.milestone === 7);

    if (m7?.status === "completed") {
      setGating({ ok: true, msg: "Already completed." });
      return;
    }
    if (!m6 || m6.status !== "completed") {
      setGating({
        ok: false,
        msg: "Complete Reports & Analytics (Milestone 6) before accessing the mentorship course.",
      });
      return;
    }
    setGating({ ok: true });
  }, [milestones.data]);

  const handleComplete = () => {
    completeMilestone.mutate({ milestone: 7 });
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
        {!user && <SiteNavigation variant="public" />}
        <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 text-center">
            <ShieldAlert className="h-10 w-10 mx-auto text-[#c0392b] mb-4" />
            <h2 className="text-xl font-bold text-[#16243d] mb-2">
              Mentorship Course Locked
            </h2>
            <p className="text-[#4a566a] mb-6">{gating.msg}</p>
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

  if (gating.msg === "Already completed.") {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        {!user && <SiteNavigation variant="public" />}
        <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 text-center border-[#2d6a4f] bg-[#2d6a4f]/10">
            <CheckCircle2 className="h-10 w-10 mx-auto text-[#2d6a4f] mb-4" />
            <h2 className="text-xl font-bold text-[#16243d] mb-2">
              Certificate Awarded
            </h2>
            <p className="text-[#4a566a] mb-6">
              You have completed the Pre-University Mentorship Certificate
              programme. Your certificate has been issued.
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
      {!user && <SiteNavigation variant="public" />}
      <main className="container mx-auto px-4 py-8 sm:px-6 max-w-3xl">
        <Link
          href="/portal/senior"
          className="inline-flex items-center gap-2 text-sm text-[#16243d] hover:text-[#c9a34e] mb-6"
        >
          <ArrowRight className="h-4 w-4" /> Back to Roadmap
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
              <Award className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#16243d]">
                Pre-University Mentorship Certificate
              </h1>
              <p className="text-xs text-[#4a566a]">
                Milestone 7 of 7 · KES 3,999 in 3 installments
              </p>
            </div>
          </div>

          <p className="text-[#4a566a] mb-6">
            A comprehensive transition course for senior students and freshers
            covering university life, leadership, interpersonal skills, personal
            and mental health, communication, careers, and entrepreneurship.
          </p>

          <div className="space-y-3 mb-6">
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/30">
              <span className="text-sm text-[#4a566a]">Programme fee</span>
              <span className="font-semibold text-[#16243d]">KES 3,999</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/30">
              <span className="text-sm text-[#4a566a]">Installment 1</span>
              <span className="text-sm text-[#4a566a]">KES 1,333</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/30">
              <span className="text-sm text-[#4a566a]">Installment 2</span>
              <span className="text-sm text-[#4a566a]">KES 1,333</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-[#16243d]/10 bg-[#f7f3e8]/30">
              <span className="text-sm text-[#4a566a]">Installment 3</span>
              <span className="text-sm text-[#4a566a]">KES 1,333</span>
            </div>
          </div>

          <p className="text-sm text-[#4a566a] mb-6">
            Topics include: what to expect in college or university, leadership,
            interpersonal skills, personal and mental health, communication,
            careers, and entrepreneurship.
          </p>

          <div className="space-y-3">
            <Link
              href="/courses/pre-university-mentorship"
              className="w-full bg-[#c9a34e] text-[#16243d] py-3 rounded-lg font-semibold text-center hover:bg-[#b2701e] transition-colors"
            >
              Open Mentorship Course
            </Link>
            <Button
              onClick={handleComplete}
              disabled={completeMilestone.isPending}
              variant="outline"
              className="w-full"
            >
              {completeMilestone.isPending
                ? "Finalising…"
                : "I have completed the course — award certificate"}
            </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}
