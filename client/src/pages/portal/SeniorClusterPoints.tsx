/* Profound IQ — Senior Portal: KUCCPS Cluster Points Calculator (Milestone 2) */
import { useAuth } from "@/_core/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calculator, ArrowRight, CheckCircle2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useSeniorNextCompletion } from "@/lib/seniorNextCompletion";
import { KuccpsCalculator } from "@/components/portal/KuccpsCalculator";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { SeniorMilestoneStepper } from "@/components/SeniorMilestoneStepper";

export default function SeniorClusterPoints() {
  const [, navigate] = useLocation();
  const { completeMilestoneOnNext } = useSeniorNextCompletion();
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen bg-[var(--bg)]">
                <main className="container mx-auto px-4 py-12 sm:px-6 max-w-2xl">
          <Card className="p-8 sm:p-12 text-center">
            <Calculator
              className="h-14 w-14 mx-auto text-[#c9a34e] mb-6"
              aria-hidden="true"
            />
            <h1 className="text-2xl font-bold text-[#16243d] mb-3">
              Sign in to continue
            </h1>
            <p className="text-[#4a566a] mb-8">
              You need an account to access the KUCCPS Cluster Points
              Calculator.
            </p>
            <Link
              href="/auth?returnTo=/portal/senior/cluster-points"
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
            <main className="container mx-auto px-4 py-8 sm:px-6 max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/portal/senior/introduction"
            className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
          >
            <ArrowRight className="h-4 w-4 rotate-180" /> Back to Introduction
          </Link>
          <SeniorHomeButton />
        </div>

        <div className="-mx-4 sm:-mx-6 mb-6"><SeniorMilestoneStepper /></div>
        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
              <Calculator className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#16243d] mb-1">
                KUCCPS Cluster Points Calculator
              </h1>
              <p className="text-xs text-[#4a566a]">
                Milestone 2 of 7 &middot; Cluster Points
              </p>
            </div>
          </div>

          <p className="text-[#4a566a] mb-6 leading-relaxed">
            Calculate your KCSE cluster points compatible with any exam system.
            Select your subjects and grades, choose your 4 cluster subjects, and
            get an estimate of your cluster points and programme eligibility.
          </p>

          <KuccpsCalculator />

          <div className="mt-8 pt-6 border-t border-[#16243d]/10 flex items-center justify-between">
            <Link
              href="/portal/senior/introduction"
              className="inline-flex items-center gap-2 text-sm text-[#4a566a] hover:text-[#16243d] hover:underline transition-colors"
            >
              <ArrowRight className="h-4 w-4 rotate-180" /> Back to Introduction
            </Link>
            <Button
              onClick={() => { void completeMilestoneOnNext(2).then(() => navigate("/portal/senior/subject-matcher")); }}
              className="bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] py-3 px-6 text-lg font-semibold"
            >
                Next: Milestone 3 · Subject Matcher{" "}
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
          </div>
        </Card>
      </main>
    </div>
  );
}


