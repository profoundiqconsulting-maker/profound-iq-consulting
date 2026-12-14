/* Profound IQ Academy — /academy
 *
 * Public landing page for the Academy division of Profound IQ Consulting.
 * Presents the three learning pathways (Junior, Senior, Professional) and
 * routes learners to their authenticated portal dashboards.
 *
 * All course metadata is read from the real published catalogue — no
 * invented courses, pricing or enrolment statistics.
 */
import { ArrowRight, GraduationCap, Compass, BriefcaseBusiness } from "lucide-react";
import { Link } from "wouter";
import { PublicPageShell } from "@/components/PublicPageShell";
import { PathwayCard } from "@/components/academy/PathwayCard";
import { ACADEMY_PATHWAYS } from "@/lib/academyPathways";
import { Button } from "@/components/ui/button";

export default function Academy() {
  return (
    <PublicPageShell
      eyebrow="Profound IQ Academy"
      title="Your Journey. Your Potential. Your Future."
      intro="Learning for every stage of life. Practical, engaging and transformational learning to help you grow academically, personally and professionally."
      hideHero
      cta={{ label: "Explore the pathways", href: "/academy#pathways" }}
    >
      <section id="pathways" className="py-20 sm:py-24 border-b border-[#16243d]/10">
        <div className="container px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Three pathways, one Academy
              </p>
              <h2 className="font-serif text-4xl font-bold tracking-[-.03em] text-[#16243d] sm:text-5xl">
                Learn. Grow. Transform.
              </h2>
            </div>
            <p className="mt-4 sm:mt-0 text-sm text-[#4a566a]">
              Profound IQ Academy — educational programmes, professional
              courses and certificates from Junior School through professional
              life.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-3 lg:max-w-[1200px] lg:mx-auto">
            {ACADEMY_PATHWAYS.map(pathway => (
              <PathwayCard key={pathway.id} pathway={pathway} />
            ))}
          </div>

          <div className="mt-16 rounded-3xl border border-[#16243d]/15 bg-[#fffaf0] p-8 sm:p-12 text-center">
            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
              How it works
            </p>
            <h3 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#16243d]">
              Choose a pathway, enter your portal, start learning
            </h3>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-6 sm:gap-10">
              {[
                {
                  label: "1. Choose",
                  body:
                    "Pick your pathway — Junior, Senior or Professional Academy.",
                },
                {
                  label: "2. Enter your portal",
                  body:
                    "Sign in to your dashboard where your courses and progress live.",
                },
                {
                  label: "3. Learn & achieve",
                  body:
                    "Work through lessons and quizzes to earn certificates as you complete courses.",
                },
              ].map((step, i) => (
                <div key={i} className="max-w-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--brand)]/40 bg-[#16243d]/5 mb-3">
                    <span className="text-[11px] font-black text-[var(--brand)]">
                      {i + 1}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-[#16243d]">{step.label}</p>
                  <p className="mt-1 text-sm text-[#4a566a] leading-6">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
              Ready to begin
            </p>
            <h2 className="font-serif text-4xl font-bold tracking-[-.03em] text-[#16243d] sm:text-5xl">
              Your next chapter starts here
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-sm leading-7 text-[#4a566a]">
              Every pathway is free to explore. Sign in to enrol, track
              progress and earn certificates.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/auth?mode=login&returnTo=/academy"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-[#16243d] px-6 py-4 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20"
              >
                Sign in <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link
                href="/auth?mode=register&returnTo=/academy"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 px-6 py-4 text-[11px] font-black uppercase tracking-[.12em] transition-all border-[#16243d] text-[#16243d] hover:bg-[#16243d]/5 hover:text-[#8b5e14]"
              >
                Create an account
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

