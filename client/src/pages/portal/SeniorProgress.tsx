/* Profound IQ — Senior Portal Progress */
import { SiteNavigation } from "@/components/SiteNavigation";
import { SeniorHomeButton } from "@/components/portal/SeniorHomeButton";
import { Card } from "@/components/ui/card";
import { CheckCircle2, Circle, Clock } from "lucide-react";

const MILESTONES = [
  { label: "Complete Psychometric Assessment", done: true },
  { label: "Review CareerPath Results", done: true },
  { label: "Select Subject Combination", done: false },
  { label: "Build University Shortlist", done: false },
  { label: "Apply via KUCCPS", done: false },
  { label: "Prepare for Interviews", done: false },
];

export default function SeniorProgress() {
  return (
    <div className="min-h-screen bg-[var(--bg)]">
      <SiteNavigation variant="public" />
      <main className="container mx-auto px-4 py-8 sm:px-6">
        <div className="mb-4">
          <SeniorHomeButton />
        </div>
        <h1 className="text-3xl font-bold text-[#16243d]">📈 Progress</h1>
        <p className="mt-2 text-[#4a566a]">
          Track your career pathway exploration, assessment completion, and university application readiness.
        </p>

        <Card className="mt-6 p-5">
          <h2 className="text-lg font-semibold text-[#16243d]">Milestones</h2>
          <ul className="mt-3 space-y-2">
            {MILESTONES.map(m => (
              <li key={m.label} className="flex items-center gap-3">
                {m.done ? (
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                ) : (
                  <Circle className="h-5 w-5 text-[#4a566a]" />
                )}
                <span className={m.done ? "text-[#16243d]" : "text-[#4a566a]"}>{m.label}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="mt-4 p-5">
          <h2 className="text-lg font-semibold text-[#16243d]">AI Next Steps</h2>
          <div className="mt-3 flex items-start gap-3">
            <Clock className="h-5 w-5 text-[#c9a34e]" />
            <p className="text-sm text-[#4a566a]">
              Complete your subject combination selection to unlock personalised university recommendations.
            </p>
          </div>
        </Card>
      </main>
    </div>
  );
}

