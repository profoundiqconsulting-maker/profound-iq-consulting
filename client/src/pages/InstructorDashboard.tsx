/* Profound IQ — Instructor Dashboard (/instructor).
 *
 * Instructor/facilitator experience for assigned courses and learners.
 * Instructor assignments and learner-progress data are wired in the backend
 * (Phase 7). Until then, this page shows an authorized empty state so the
 * navigation and layout are in place without inventing learner statistics.
 */
import { ArrowRight, BookOpen, ClipboardList } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import DashboardLayout from "@/components/DashboardLayout";
import { DashboardHero } from "@/components/dashboard/DashboardHero";
import { Section } from "@/components/dashboard/Section";
import { StatCard } from "@/components/dashboard/StatCard";

export default function InstructorDashboard() {
  return (
    <DashboardLayout role="staff" title="Instructor Workspace">
      <main className="min-h-screen bg-[var(--bg)] px-4 py-8 text-[var(--fg)] sm:px-8 lg:px-12">
        <div className="mx-auto max-w-6xl">
          <DashboardHero
            eyebrow="Instructor workspace"
            title="Your assigned courses"
            description="Manage assigned courses, review learner progress, and grade assessments. Course and learner data appears here once you are assigned to a course."
            stats={[
              {
                label: "Assigned courses",
                value: "0",
                icon: <BookOpen size={18} />,
              },
              {
                label: "Learners to review",
                value: "0",
                icon: <ClipboardList size={18} />,
              },
            ]}
          />

          <Section
            id="assigned-courses"
            eyebrow="Assigned courses"
            title="No assigned courses yet"
            description={
              <>
                You are not currently assigned to any courses as an instructor.
                Once assigned, your course roster, learner progress, and
                assessment review queue will appear here.
              </>
            }
            isEmpty
            emptyMessage="Contact an administrator to be assigned to a course."
          >
            <div className="flex flex-col sm:flex-row gap-4 justify-start sm:justify-center">
              <Button
                asChild
                variant="outline"
                className="px-6 py-3"
              >
                <Link href="/courses">
                  <BookOpen size={15} aria-hidden="true" />
                  Browse course catalogue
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
        </div>
      </main>
    </DashboardLayout>
  );
}

