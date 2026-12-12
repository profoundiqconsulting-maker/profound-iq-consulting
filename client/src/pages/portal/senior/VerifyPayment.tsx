import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";

const MILESTONE_ROUTES: Record<number, string> = {
  1: "/portal/senior/cluster-points",
  2: "/portal/senior/subject-matcher",
  3: "/portal/senior/psychometric",
  4: "/portal/senior/university-match",
  5: "/portal/senior/progress",
  6: "/portal/senior/mentorship",
};

export default function VerifyPayment() {
  const params = new URLSearchParams(window.location.search);
  const milestone = Number(params.get("milestone"));
  const reference = params.get("reference");
  const target = MILESTONE_ROUTES[milestone] ?? "/portal/senior";
  const [error, setError] = useState<string | null>(null);
  const attemptedRef = useRef(false);

  const verifyPayment = trpc.unipath.verifyPayment.useMutation({
    onError: err =>
      setError(err.message || "Payment verification failed. Please try again."),
  });

  useEffect(() => {
    if (attemptedRef.current) return;
    attemptedRef.current = true;
    if (!reference || !Number.isInteger(milestone) || milestone < 1) {
      window.location.replace("/portal/senior");
      return;
    }
    verifyPayment
      .mutateAsync({ milestone, reference })
      .then(() => window.location.replace(target))
      .catch(() => {
        // onError above surfaces the verification failure to the user.
      });
    // Runs once on mount with the callback URL's milestone/reference.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-4">
        <Card className="p-8 text-center max-w-md">
          <p className="text-lg font-semibold text-[#16243d]">
            Payment verification failed
          </p>
          <p className="mt-2 text-sm text-[#c0392b]" role="alert">
            {error}
          </p>
          <Link
            href={`/portal/senior/introduction?milestone=${milestone}&reference=${reference ?? ""}`}
            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e] hover:underline transition-colors"
          >
            Return to Introduction to retry
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)]">
      <Card className="p-8 text-center">
        <p className="text-lg font-semibold">Verifying payment…</p>
      </Card>
    </div>
  );
}
