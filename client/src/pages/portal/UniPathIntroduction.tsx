/* Profound IQ — Senior Portal UniPath Introduction (Milestone 1) */
import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { Link } from "wouter";
import { SiteNavigation } from "@/components/SiteNavigation";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";
import {
  isAlreadyPaidPaymentError,
  isAlreadyPaidPaymentResponse,
} from "@/lib/paymentAlreadyPaid";

const MILESTONES = [
  { id: 1, label: "Introduction", subtitle: "you are here" },
  { id: 2, label: "KUCCPS Cluster Points", subtitle: "" },
  { id: 3, label: "Subject Matcher", subtitle: "" },
  { id: 4, label: "Psychometric Assessment", subtitle: "" },
  { id: 5, label: "University Match", subtitle: "" },
  { id: 6, label: "Reports & Analytics", subtitle: "" },
  { id: 7, label: "Pre-University Mentorship", subtitle: "" },
] as const;

export default function UniPathIntroduction() {
  const { user } = useAuth();
  const [payError, setPayError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  const initPayment = trpc.unipath.initializePayment.useMutation({
    onError: error => {
      if (isAlreadyPaidPaymentError(error)) {
        void finishIntroduction("/portal/senior/cluster-points");
        return;
      }
      setPayError(error.message || "Payment failed");
    },
    onSettled: () => setIsPaying(false),
  });
  const completeMilestone = trpc.unipath.completeMilestone.useMutation();
  // Hitting "next" past the introduction (payment confirmed) records
  // Milestone 1 as completed so roadmap analytics update.
  const finishIntroduction = async (destination: string) => {
    try {
      await completeMilestone.mutateAsync({ milestone: 1 });
    } catch {
      // Already completed — continue regardless.
    }
    window.location.href = destination;
  };

  const verifyPayment = trpc.unipath.verifyPayment.useMutation({
    onError: error => setPayError(error.message || "Verification failed"),
    onSuccess: () => {
      void finishIntroduction("/portal/senior");
    },
  });

  const searchParams = new URLSearchParams(
    typeof window !== "undefined" ? window.location.search : ""
  );
  const refParam = searchParams.get("reference");
  const milestoneParam = searchParams.get("milestone");

  useEffect(() => {
    if (refParam && milestoneParam) {
      verifyPayment
        .mutateAsync({
          milestone: Number(milestoneParam),
          reference: refParam,
        })
        .catch(() => {});
    }
  }, [refParam, milestoneParam, verifyPayment]);

  const handlePay = () => {
    if (!user?.email) {
      setPayError("Please log in to continue.");
      return;
    }
    setIsPaying(true);
    setPayError(null);
    initPayment
      .mutateAsync({ milestone: 1, amountKes: 100 })
      .then(data => {
        if (isAlreadyPaidPaymentResponse(data)) {
          void finishIntroduction("/portal/senior/cluster-points");
          return;
        }
        window.location.href = data.authorizationUrl;
      })
      .catch(() => {});
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
        {!user && <SiteNavigation variant="public" />}
        <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 sm:p-12 text-center">
            <BookOpen
              className="h-14 w-14 mx-auto text-[#c9a34e] mb-6"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold text-[#16243d] mb-3">
              Sign in to continue
            </h1>
            <p className="text-[#4a566a] mb-8">
              You need an account to purchase and track your UniPath roadmap.
            </p>
            <Link
              href="/auth?returnTo=/portal/senior/introduction"
              className="w-full bg-[#16243d] text-white py-4 rounded-lg font-semibold text-lg hover:bg-[#0f1a33] transition-colors"
            >
              Sign in
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg)]">
      {!user && <SiteNavigation variant="public" />}
      <main className="container mx-auto px-4 py-8 sm:px-6 max-w-2xl">
        {/* Back link — demoted, below fold */}
        <div className="flex items-center justify-between gap-2 text-sm text-[#4a566a] mb-8">
          <Link
            href="/portal/senior?view=roadmap"
            className="inline-flex items-center gap-2 hover:text-[#16243d] hover:underline transition-colors"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Back to Roadmap
          </Link>
          <SeniorHomeButton />
        </div>

        <div className="-mx-4 sm:-mx-6 mb-6"><SeniorMilestoneStepper /></div>
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
              <BookOpen className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#16243d] mb-1">
                Start your UniPath journey
              </h1>
              <p className="text-xs text-[#4a566a]">
                Milestone 1 of 7 &middot; Introduction
              </p>
            </div>
          </div>

          <p className="text-[#4a566a] mb-6 leading-relaxed">
            UniPath is a guided roadmap for senior students transitioning to
            college or university. You will move through seven milestones in
            order, each unlocking the next when completed.
          </p>

          {/* Step indicator — horizontal text labels */}
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-3">
              {MILESTONES.map((m, i) => (
                <>
                  <div key={m.id} className="flex flex-col items-center gap-1">
                    <div
                      className={`h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                        m.id === 1
                          ? "bg-[#c9a34e] text-[#16243d] shadow-sm"
                          : "bg-[#16243d]/10 text-[#4a566a]"
                      }`}
                      aria-label={
                        m.id === 1
                          ? `Step ${m.id}: ${m.label}, current`
                          : `Step ${m.id}: ${m.label}, upcoming`
                      }
                    >
                      {m.id}
                    </div>
                    <span
                      className={`text-[11px] leading-none text-center ${
                        m.id === 1
                          ? "text-[#16243d] font-semibold"
                          : "text-[#4a566a]"
                      }`}
                      title={m.label}
                    >
                      {m.label.length > 10
                        ? m.label.slice(0, 10) + "…"
                        : m.label}
                    </span>
                  </div>
                  {i < MILESTONES.length - 1 && (
                    <div
                      className="h-[1px] w-4 flex-shrink-0 bg-[#16243d]/20"
                      aria-hidden="true"
                    />
                  )}
                </>
              ))}
            </div>
            <p className="text-[11px] text-[#4a566a] text-center mt-2">
              Complete milestones in order to progress.
            </p>
          </div>

          {/* Price block — prominent value proposition */}
          <div className="rounded-xl border border-[#c9a34e]/30 bg-[#c9a34e]/10 p-5 sm:p-6 mb-8">
            <div className="flex items-baseline gap-1 mb-3">
              <span className="text-4xl font-bold text-[#16243d]">KES 199</span>
              <span className="text-sm font-medium text-[#4a566a]">
                one-time
              </span>
            </div>
            <p className="text-sm text-[#4a566a] mb-4">
              Activates your UniPath roadmap and unlocks Milestone 2 (KUCCPS
              Cluster Points Calculator).
            </p>
            <ul className="text-sm text-[#4a566a] space-y-1 list-disc pl-6">
              <li>Instant access after payment</li>
              <li>Progress saved to your account</li>
              <li>Seven milestones to university readiness</li>
            </ul>
          </div>

          {/* Payment state announcements */}
          <div aria-live="polite" aria-atomic="true" className="sr-only">
            {isPaying ? "Initializing payment…" : payError || ""}
          </div>

          {payError && (
            <p className="mb-6 text-sm text-[#c0392b]" role="alert">
              {payError}
            </p>
          )}

          <Button
            onClick={handlePay}
            disabled={isPaying}
            className="w-full bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] disabled:opacity-60 disabled:cursor-not-allowed py-3 text-lg font-semibold"
          >
            {isPaying ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Initializing…
              </span>
            ) : (
              "Pay KES 199 via Paystack"
            )}
          </Button>

          <p className="mt-4 text-xs text-[#4a566a] text-center">
            <ShieldCheck className="h-3 w-3 mr-1" aria-hidden="true" />
            Secure payment powered by Paystack
          </p>
        </Card>

        {/* Back link repeated below fold for mobile */}
        <div className="mt-8 flex justify-center">
          <Link
            href="/portal/senior?view=roadmap"
            className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Back to Roadmap
          </Link>
        </div>
      </main>
    </div>
  );
}

