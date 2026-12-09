/* Profound IQ — Senior Portal Feedback & Evaluation (Milestone 7) */
import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowRight,
  ClipboardList,
  CheckCircle2,
  ShieldAlert,
  Star,
} from "lucide-react";

type RatingOption = { label: string; value: number };

const RATINGS: RatingOption[] = [
  { label: "Poor", value: 1 },
  { label: "Fair", value: 2 },
  { label: "Good", value: 3 },
  { label: "Very Good", value: 4 },
  { label: "Excellent", value: 5 },
];

export default function SeniorFeedbackEvaluation() {
  const { user } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const [gating, setGating] = useState<{ ok: boolean; msg?: string } | null>(
    null
  );

  const [overallRating, setOverallRating] = useState<number | null>(null);
  const [contentRating, setContentRating] = useState<number | null>(null);
  const [supportRating, setSupportRating] = useState<number | null>(null);
  const [wouldRecommend, setWouldRecommend] = useState<boolean | null>(null);
  const [improvements, setImprovements] = useState("");
  const [testimonial, setTestimonial] = useState("");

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
    const m6 = data.find(m => m.milestone === 6);
    const m7 = data.find(m => m.milestone === 7);

    if (m7?.status === "completed") {
      setGating({ ok: true, msg: "Already completed." });
      return;
    }
    if (!m6 || m6.status !== "completed") {
      setGating({
        ok: false,
        msg: "Complete the Pre-University Mentorship course (Milestone 6) before accessing feedback and evaluation.",
      });
      return;
    }
    setGating({ ok: true });
  }, [milestones.data]);

  const handleSubmit = () => {
    autoCompleteFreeMilestone.mutate({ milestone: 7 });
    setSubmitted(true);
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
              Feedback Locked
            </h2>
            <p className="text-[#4a566a] mb-6">{gating.msg}</p>
            <Link
              href="/portal/senior/mentorship"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]"
            >
              Go to Mentorship Course <ArrowRight className="h-4 w-4" />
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
              Feedback Recorded
            </h2>
            <p className="text-[#4a566a] mb-6">
              Thank you for evaluating the UniPath programme. Your feedback has
              been recorded.
            </p>
            <Link
              href="/portal/senior/upgrade-portal"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#16243d] hover:text-[#c9a34e]"
            >
              Next: Upgrade to Student Portal <ArrowRight className="h-4 w-4" />
            </Link>
          </Card>
        </main>
      </div>
    );
  }

  const ratingGroup = (
    label: string,
    value: number | null,
    onChange: (v: number) => void
  ) => (
    <div className="mb-4">
      <p className="text-xs font-semibold text-[#16243d] mb-2">{label}</p>
      <div className="flex gap-1">
        {RATINGS.map(r => (
          <button
            key={r.value}
            onClick={() => onChange(r.value)}
            className={`h-9 w-9 rounded-lg border flex items-center justify-center text-sm font-medium transition-colors ${
              overallRating === r.value ||
              contentRating === r.value ||
              supportRating === r.value
                ? "bg-[#c9a34e] text-[#16243d] border-[#c9a34e]"
                : "border-[#16243d]/10 bg-white text-[#4a566a] hover:border-[#16243d]/30"
            }`}
          >
            {r.value}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)]">
            <main className="container mx-auto px-4 py-8 sm:px-6 max-w-3xl">
        <Link
          href="/portal/senior/mentorship"
          className="inline-flex items-center gap-2 text-sm text-[#16243d] hover:text-[#c9a34e] mb-6"
        >
          <ArrowRight className="h-4 w-4 rotate-180" /> Back to Mentorship
        </Link>

        <Card className="p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c9a34e]/15 text-[#16243d]">
              <ClipboardList className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#16243d]">
                Feedback &amp; Evaluation
              </h1>
              <p className="text-xs text-[#4a566a]">
                Milestone 7 of 8 &middot; Programme Feedback
              </p>
            </div>
          </div>

          <p className="text-[#4a566a] mb-6">
            Help us improve the UniPath programme. Your evaluation of the
            mentorship course and overall journey will shape the experience for
            future students.
          </p>

          {submitted ? (
            <div className="rounded-lg border border-[#2d6a4f]/30 bg-[#2d6a4f]/10 p-6">
              <CheckCircle2 className="h-8 w-8 mx-auto text-[#2d6a4f] mb-4" />
              <h2 className="text-xl font-bold text-[#16243d] text-center mb-2">
                Thank You!
              </h2>
              <p className="text-[#4a566a] text-center mb-6">
                Your feedback has been recorded. You can now proceed to the next
                milestone.
              </p>
              <Button
                onClick={handleSubmit}
                className="w-full bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e]"
              >
                Next: Upgrade to Student Portal
              </Button>
            </div>
          ) : (
            <>
              <div className="space-y-6">
                {ratingGroup(
                  "Overall experience",
                  overallRating,
                  setOverallRating
                )}
                {ratingGroup(
                  "Course content quality",
                  contentRating,
                  setContentRating
                )}
                {ratingGroup(
                  "Support and guidance",
                  supportRating,
                  setSupportRating
                )}

                <div className="mb-4">
                  <p className="text-xs font-semibold text-[#16243d] mb-2">
                    Would you recommend UniPath to a friend or classmate?
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setWouldRecommend(true)}
                      className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        wouldRecommend === true
                          ? "bg-[#c9a34e] text-[#16243d] border-[#c9a34e]"
                          : "border-[#16243d]/10 bg-white text-[#4a566a] hover:border-[#16243d]/30"
                      }`}
                    >
                      Yes
                    </button>
                    <button
                      onClick={() => setWouldRecommend(false)}
                      className={`flex-1 py-2 rounded-lg border text-sm font-medium transition-colors ${
                        wouldRecommend === false
                          ? "bg-[#c9a34e] text-[#16243d] border-[#c9a34e]"
                          : "border-[#16243d]/10 bg-white text-[#4a566a] hover:border-[#16243d]/30"
                      }`}
                    >
                      No
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <label className="block text-xs font-semibold text-[#16243d] mb-2">
                    What could we improve?
                  </label>
                  <textarea
                    value={improvements}
                    onChange={e => setImprovements(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] focus:border-[#c9a34e] focus:outline-none"
                    placeholder="Share your suggestions for improving the programme…"
                  />
                </div>

                <div className="mb-6">
                  <label className="block text-xs font-semibold text-[#16243d] mb-2">
                    Testimonial (optional)
                  </label>
                  <textarea
                    value={testimonial}
                    onChange={e => setTestimonial(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-[#16243d]/10 bg-white p-3 text-sm text-[#16243d] focus:border-[#c9a34e] focus:outline-none"
                    placeholder="Share a short testimonial about your experience…"
                  />
                </div>

                <div className="text-xs text-[#4a566a] mb-2">
                  Ratings:{" "}
                  {
                    [overallRating, contentRating, supportRating].filter(
                      Boolean
                    ).length
                  }{" "}
                  of 3 completed
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={
                    !overallRating ||
                    !contentRating ||
                    !supportRating ||
                    wouldRecommend === null
                  }
                  className="w-full bg-[#c9a34e] text-[#16243d] hover:bg-[#b2701e] py-3 text-lg font-semibold"
                >
                  Submit Feedback &amp; Complete Milestone
                </Button>
              </div>
            </>
          )}
        </Card>
      </main>
    </div>
  );
}

