/* Profound IQ — Guardian Dashboard (/guardian).
 *
 * Parent/guardian experience for Junior and Senior Academy learners.
 * Linked-learner data and guardian relationships are wired in the backend
 * (Phase 7). Until then, this page shows an authorized empty state so the
 * navigation and layout are in place without inventing learner statistics.
 */
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowRight, Users } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardHero } from "@/components/dashboard/DashboardHero";
import { Section } from "@/components/dashboard/Section";
import { StatCard } from "@/components/dashboard/StatCard";

export default function GuardianDashboard() {
  const { isAuthenticated } = useAuth();

  return (
    <DashboardLayout role="user" title="Guardian Dashboard">
      <main className="min-h-screen bg-[var(--bg)] px-4 py-8 text-[var(--fg)] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <DashboardHero
            eyebrow="Guardian workspace"
            title="Your learners, in one place"
            description="View linked learners&rsquo; progress, course participation, and achievements. Manage consent and receive notifications for the learners under your care."
            showWelcome
            stats={[
              {
                label: "Linked learners",
                value: "0",
                icon: <Users size={18} />,
              },
              {
                label: "Active courses",
                value: "0",
                icon: <Users size={18} />,
              },
            ]}
          />

          <Section
            id="linked-learners"
            eyebrow="Linked learners"
            title="No linked learners yet"
            description={
              <>
                Guardian-learner relationships are not yet configured on your
                account. Once a learner is linked to you, their course progress,
                quiz results, and certificates will appear here.
              </>
            }
            isEmpty
            emptyMessage="Set up guardian links in account settings to start monitoring learner progress."
          >
            <div className="flex flex-col sm:flex-row gap-4 justify-start sm:justify-center">
              <Button
                asChild
                variant="outline"
                disabled
                className="px-6 py-3"
              >
                <Link href="/dashboard">
                  <Users size={15} aria-hidden="true" />
                  Manage guardian links
                </Link>
              </Button>
              <Button
                asChild
                variant="brand"
                className="px-6 py-3"
              >
                <Link href="/academy">
                  <ArrowRight size={15} aria-hidden="true" />
                  Explore the Academy
                </Link>
              </Button>
            </div>
          </Section>

          <Section
            id="guardian-notices"
            eyebrow="Guardian notices"
            title="Safeguarding and consent"
            description={
              <>
                Junior Academy enrolment for minors requires parent or guardian
                consent. No minor enrolment workflow is enabled until those
                protections are in place.
              </>
            }
            className="bg-[#fffaf0] border-[#16243d]/15"
          >
            <ul className="space-y-3 text-sm leading-7 text-[#4a566a]">
              <li className="flex gap-3">
                <span className="shrink-0 text-[var(--brand)]">&#10003;</span>
                Guardian consent required before any minor enrolment.
              </li>
              <li className="flex gap-3">
                <span className="shrink-0 text-[var(--brand)]">&#10003;</span>
                Only learners linked to your account are visible here.
              </li>
              <li className="flex gap-3">
                <span className="shrink-0 text-[var(--brand)]">&#10003;</span>
                You control which progress data is shared with instructors.
              </li>
            </ul>
          </Section>
        </div>
      </main>
    </DashboardLayout>
  );
}

