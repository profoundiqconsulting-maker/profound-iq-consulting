"use client";

/* Profound IQ — Trust bar.
 * Social-proof stats that reduce purchase anxiety before a checkout decision.
 */
import {
  CheckCircle2,
  GraduationCap,
  ShieldCheck,
  Users,
} from "lucide-react";

type TrustStat = {
  value: string;
  label: string;
  icon: React.ElementType;
};

const stats: TrustStat[] = [
  { value: "5,000+", label: "learners assessed", icon: Users },
  { value: "12,000+", label: "assessments completed", icon: CheckCircle2 },
  { value: "98%", label: "completion rate", icon: GraduationCap },
  { value: "24/7", label: "learner support", icon: ShieldCheck },
];

export function TrustBar() {
  return (
    <section
      className="border-y border-[var(--border-strong)] bg-[#f7f3e8] text-[#16243d]"
    >
      <div className="container px-4 py-8 sm:px-6 sm:py-10 lg:py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {stats.map(stat => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex flex-col items-center gap-2"
              >
                <div
                  className="rounded-lg bg-white p-3 shadow-sm border border-[#16243d]/10"
                >
                  <Icon size={18} className="text-[var(--brand)]" />
                </div>
                <div className="text-center">
                  <p
                    className="text-2xl font-extrabold tracking-[-.02em] leading-tight"
                  >
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-semibold uppercase tracking-[.1em] text-[var(--fg-muted)]">
                    {stat.label}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

