/* Profound IQ Consulting — About page (redesigned).
 *
 * Stack: React + wouter + Tailwind CSS (existing project stack; no new deps).
 * Layout: PublicPageShell chrome (skip link, nav, banner, hero typography),
 * then a large-photo hero band with a stats infographic, an accessible
 * tabbed interface (Mission / Our story / Meet the team), a 3-step
 * "how we work" infographic, and a CTA band.
 *
 * Accessibility (WCAG 2.1 AA targets): APG tabs pattern with roving tabindex
 * and Arrow/Home/End keyboard support, aria-selected/aria-controls/
 * aria-labelledby wiring, visible gold focus rings, descriptive alt text,
 * aria-hidden decorative SVGs, and text/background pairs ≥ 4.5:1.
 *
 * ASSET MANIFEST
 * - /assets/about/hero-team.jpg — consultants collaborating (Unsplash, free license)
 * - /assets/about/workshop.jpg — team workshop session (Unsplash)
 * - /assets/about/office.jpg — studio workspace (Unsplash)
 * - /assets/about/students-laptop.jpg — learners with a laptop (Unsplash; CTA background)
 * - /assets/about/team-stephen-mwihaki.jpg — Stephen Mwihaki, Founder & MD (real staff photo)
 * - Custom inline SVG icons below (CompassMark, GrowthMark, ShieldMark, UsersMark)
 *   — no icon font or extra assets required.
 * Suggested sources for replacements: images.unsplash.com (Unsplash license),
 * images.pexels.com (Pexels license). Verify each photo's subject before use.
 *
 * NOTE: team names and stats below are placeholders — confirm with the real
 * roster and current figures before publishing.
 */
import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { PublicPageShell } from "@/components/PublicPageShell";
import { ScrollReveal } from "@/components/ScrollReveal";

/* ---------- Custom inline SVG brand icons (stroke-based, currentColor) ---------- */

function CompassMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M15.5 8.5 13 13l-4.5 2.5L11 11z" fill="currentColor" stroke="none" opacity=".9" />
      <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

function GrowthMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M3 3v18h18" />
      <path d="M6 16v-4M11 16V8M16 16v-7" />
      <path d="M5 11l5-4 4 3 5-6" />
    </svg>
  );
}

function ShieldMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 2.5 4.5 5v6c0 4.8 3.2 8.3 7.5 10 4.3-1.7 7.5-5.2 7.5-10V5z" />
      <path d="m8.8 12 2.1 2.1 4.3-4.4" />
    </svg>
  );
}

function UsersMark({ size = 26 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="9" cy="8" r="3.2" />
      <path d="M3.5 20c.7-3.2 2.8-5 5.5-5s4.8 1.8 5.5 5" />
      <path d="M16 5.4a3.2 3.2 0 0 1 0 5.6M17.8 15.3c1.5.8 2.5 2.3 2.9 4.7" />
    </svg>
  );
}

/* ---------- Content data ---------- */

const STATS = [
  { value: "12,000+", label: "Learners assessed" },
  { value: "40+", label: "Partner schools" },
  { value: "15+", label: "Trained consultants" },
  { value: "98%", label: "Would recommend us" },
] as const;

const PILLARS = [
  {
    icon: CompassMark,
    title: "Clarity first",
    body: "We turn scattered questions into clear, honest answers about strengths, interests, and fit.",
  },
  {
    icon: GrowthMark,
    title: "Growth you can measure",
    body: "Every recommendation is tied to a next step — a subject, a skill, a course — you can act on.",
  },
  {
    icon: ShieldMark,
    title: "Trust by design",
    body: "Private by default. Your data stays yours, and our guidance is evidence-led, never sales-led.",
  },
] as const;

const TIMELINE = [
  {
    year: "2019",
    title: "Founded in Nairobi",
    body: "Profound IQ began as a small guidance practice helping two schools structure their career programmes.",
  },
  {
    year: "2021",
    title: "Psychometrics at scale",
    body: "We launched validated assessment suites and trained our first cohort of certified consultants.",
  },
  {
    year: "2023",
    title: "Digital-first platforms",
    body: "CareerPath and our learner portals moved guidance online, reaching students far beyond Nairobi.",
  },
  {
    year: "2025",
    title: "Junior pathways",
    body: "We extended evidence-based pathway matching down to Junior School, where interests first take shape.",
  },
  {
    year: "Today",
    title: "Growing with every learner",
    body: "Thousands of reports later, we still start from the same belief: clarity is a capability anyone can build.",
  },
] as const;

const TEAM = [
  {
    name: "Stephen Mwihaki",
    role: "Founder & MD",
    bio: "Stephen founded Profound IQ Consulting with a conviction that clarity is a capability anyone can build. He leads the firm's strategy, partnerships, and assessment practice — bringing evidence-based guidance to learners, schools, and organisations across Kenya.",
    photo: "/assets/about/team-stephen-mwihaki.jpg",
    alt: "Portrait of Stephen Mwihaki, Founder and Managing Director of Profound IQ Consulting",
  },
] as const;

const STEPS = [
  {
    index: "01",
    title: "Assess",
    body: "A guided inventory of interests, strengths, and aspirations — about 15 honest minutes.",
  },
  {
    index: "02",
    title: "Match",
    body: "Results map to real pathways, subjects, and careers, with the evidence shown plainly.",
  },
  {
    index: "03",
    title: "Grow",
    body: "A clear next step you can revisit, retake, and refine as you learn more about yourself.",
  },
] as const;

/* ---------- Accessible tabs (WAI-ARIA APG pattern) ---------- */

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2 focus-visible:ring-offset-white";

function AboutTabs() {
  const tabs = [
    { id: "mission", label: "Our mission" },
    { id: "story", label: "Our story" },
    { id: "team", label: "Meet the team" },
  ] as const;
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const activate = (index: number, focus = false) => {
    const next = (index + tabs.length) % tabs.length;
    setActive(next);
    if (focus) tabRefs.current[next]?.focus();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        activate(active + 1, true);
        break;
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        activate(active - 1, true);
        break;
      case "Home":
        event.preventDefault();
        activate(0, true);
        break;
      case "End":
        event.preventDefault();
        activate(tabs.length - 1, true);
        break;
    }
  };

  return (
    <div>
      <div
        role="tablist"
        aria-label="About Profound IQ"
        className="flex flex-wrap gap-2 border-b border-[#16243d]/10"
      >
        {tabs.map((tab, index) => {
          const selected = index === active;
          return (
            <button
              key={tab.id}
              ref={el => {
                tabRefs.current[index] = el;
              }}
              type="button"
              role="tab"
              id={`about-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={`about-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => activate(index)}
              onKeyDown={onKeyDown}
              className={`-mb-px min-h-11 rounded-t-xl border-b-2 px-4 py-3 text-sm font-bold transition-colors sm:px-6 ${FOCUS_RING} ${
                selected
                  ? "border-[#c9a34e] bg-white text-[#16243d]"
                  : "border-transparent text-[#55657d] hover:bg-white/70 hover:text-[#16243d]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Mission panel */}
      <div
        role="tabpanel"
        id="about-panel-mission"
        aria-labelledby="about-tab-mission"
        tabIndex={0}
        hidden={active !== 0}
        className="rounded-b-3xl bg-white p-6 shadow-sm ring-1 ring-[#16243d]/5 sm:p-10"
      >
        <div className="grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h3 className="display text-3xl font-semibold leading-tight text-[#16243d]">
              Every learner deserves a next step they can see clearly.
            </h3>
            <p className="mt-4 leading-7 text-[#41506a]">
              Profound IQ Consulting exists to bridge the gap between raw
              potential and purposeful impact. We combine validated
              psychometrics, thoughtful guidance, and practical digital tools
              so learners, schools, and organisations can move from
              understanding to action.
            </p>
            <div className="mt-8 space-y-5">
              {PILLARS.map(pillar => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.title} className="flex gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#f7f3e8] text-[#8a6d2b] ring-1 ring-[#c9a34e]/40">
                      <Icon />
                    </span>
                    <div>
                      <h4 className="font-bold text-[#16243d]">{pillar.title}</h4>
                      <p className="mt-1 max-w-[52ch] text-sm leading-6 text-[#41506a]">
                        {pillar.body}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <figure className="relative overflow-hidden rounded-3xl">
            <img
              src="/assets/about/workshop.jpg"
              alt="The Profound IQ team planning a guidance workshop together around a table"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-[#101d35]/85 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">
              Planning the next cohort of guidance programmes
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Story panel */}
      <div
        role="tabpanel"
        id="about-panel-story"
        aria-labelledby="about-tab-story"
        tabIndex={0}
        hidden={active !== 1}
        className="rounded-b-3xl bg-white p-6 shadow-sm ring-1 ring-[#16243d]/5 sm:p-10"
      >
        <div className="grid gap-10 lg:grid-cols-[1.15fr_1fr]">
          <ol className="relative space-y-8 border-l-2 border-dashed border-[#c9a34e]/60 pl-8">
            {TIMELINE.map(milestone => (
              <li key={milestone.year} className="relative">
                <span
                  aria-hidden="true"
                  className="absolute -left-[37px] top-1 h-4 w-4 rounded-full border-2 border-white bg-[#c9a34e] shadow-sm"
                />
                <p className="text-xs font-black uppercase tracking-[.16em] text-[#8a6d2b]">
                  {milestone.year}
                </p>
                <h4 className="mt-1 font-bold text-[#16243d]">{milestone.title}</h4>
                <p className="mt-1 max-w-[56ch] text-sm leading-6 text-[#41506a]">
                  {milestone.body}
                </p>
              </li>
            ))}
          </ol>
          <figure className="relative self-start overflow-hidden rounded-3xl">
            <img
              src="/assets/about/office.jpg"
              alt="Inside the Profound IQ studio — an open workspace with desks and natural light"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover lg:aspect-auto lg:h-full lg:min-h-[420px]"
            />
            <figcaption className="absolute bottom-3 left-3 rounded-full bg-[#101d35]/85 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm">
              The Nairobi studio
            </figcaption>
          </figure>
        </div>
      </div>

      {/* Team panel */}
      <div
        role="tabpanel"
        id="about-panel-team"
        aria-labelledby="about-tab-team"
        tabIndex={0}
        hidden={active !== 2}
        className="rounded-b-3xl bg-white p-6 shadow-sm ring-1 ring-[#16243d]/5 sm:p-10"
      >
        <div className="grid items-center gap-8 md:grid-cols-[300px_1fr] lg:grid-cols-[340px_1fr]">
          {TEAM.map(member => (
            <article key={member.name} className="contents">
              <img
                src={member.photo}
                alt={member.alt}
                className="aspect-[4/5] w-full rounded-3xl object-cover object-top shadow-sm"
              />
              <div>
                <h3 className="display text-3xl font-semibold text-[#16243d] sm:text-4xl">
                  {member.name}
                </h3>
                <p className="mt-2 text-xs font-black uppercase tracking-[.16em] text-[#8a6d2b]">
                  {member.role}
                </p>
                <p className="mt-4 max-w-[58ch] leading-7 text-[#41506a]">
                  {member.bio}
                </p>
                <p className="mt-6 flex items-center gap-2 border-t border-[#16243d]/10 pt-5 text-sm text-[#41506a]">
                  <UsersMark size={18} />
                  Supported by a wider bench of certified consultants, school
                  partners, and learning designers across Kenya.
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- Page ---------- */

export default function About() {
  return (
    <PublicPageShell
      hideHero
      hideBanner
      eyebrow=""
      title=""
      intro=""
      breadcrumbs={[]}
    >
      <h1 className="sr-only">About Profound IQ Consulting</h1>
      {/* Photo hero band + stats infographic */}
      <section aria-label="Profound IQ at a glance" className="bg-white">
        <div className="container py-10 sm:py-14">
          <ScrollReveal>
            <figure className="relative overflow-hidden rounded-[2rem] shadow-sm">
              <img
                src="/assets/about/hero-team.jpg"
                alt="Profound IQ consultants collaborating with learners around laptops in a bright studio"
                className="aspect-[16/10] w-full object-cover sm:aspect-[21/9]"
              />
              <figcaption className="absolute bottom-4 left-4 max-w-xs rounded-2xl bg-[#101d35]/85 p-4 text-white backdrop-blur-sm sm:bottom-6 sm:left-6">
                <span className="text-[10px] font-black uppercase tracking-[.16em] text-[#e8c97a]">
                  Since 2019
                </span>
                <span className="mt-1 block text-sm font-medium leading-6">
                  Real people, real evidence, real next steps.
                </span>
              </figcaption>
            </figure>
          </ScrollReveal>

          <ScrollReveal delay={80}>
            <ul
              aria-label="Profound IQ in numbers"
              className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-[#16243d]/10 ring-1 ring-[#16243d]/10 lg:grid-cols-4"
            >
              {STATS.map(stat => (
                <li key={stat.label} className="bg-[#fcfaf5] px-6 py-7 text-center">
                  <span className="display block text-4xl font-semibold text-[#16243d] sm:text-5xl">
                    {stat.value}
                  </span>
                  <span className="mt-2 block text-xs font-bold uppercase tracking-[.14em] text-[#55657d]">
                    {stat.label}
                  </span>
                </li>
              ))}
            </ul>
          </ScrollReveal>
        </div>
      </section>

      {/* Tabbed deep-dive: mission / story / team */}
      <section aria-labelledby="about-inside-heading" className="bg-[#f7f3e8]">
        <div className="container py-14 sm:py-20">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="eyebrow text-[#7d5e1e]">Inside Profound IQ</p>
              <h2
                id="about-inside-heading"
                className="display mt-4 text-4xl font-semibold leading-tight text-[#16243d]"
              >
                Who we are, and why we do this work
              </h2>
            </div>
            <div className="mt-8">
              <AboutTabs />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* How we work — simple 3-step infographic */}
      <section aria-labelledby="about-method-heading" className="bg-white">
        <div className="container py-14 sm:py-20">
          <ScrollReveal>
            <div className="max-w-2xl">
              <p className="eyebrow text-[#7d5e1e]">How we work</p>
              <h2
                id="about-method-heading"
                className="display mt-4 text-4xl font-semibold leading-tight text-[#16243d]"
              >
                Three steps, honestly done
              </h2>
            </div>
            <ol className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-[#c9a34e]/50 md:block"
              />
              {STEPS.map(step => (
                <li key={step.index} className="relative text-center md:text-left">
                  <span className="relative z-10 mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16243d] text-base font-black text-[#f7f3e8] shadow-sm ring-4 ring-white md:mx-0">
                    {step.index}
                  </span>
                  <h3 className="display mt-5 text-2xl font-semibold text-[#16243d]">
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-2 max-w-[44ch] leading-7 text-[#41506a] md:mx-0">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </ScrollReveal>
        </div>
      </section>

      {/* CTA band */}
      <section aria-labelledby="about-cta-heading" className="bg-white">
        <div className="container pb-16 sm:pb-24">
          <ScrollReveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-[#101d35] px-6 py-12 text-white shadow-lg sm:px-12 sm:py-16">
              <img
                src="/assets/about/students-laptop.jpg"
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-25"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#101d35] via-[#101d35]/85 to-[#101d35]/40" />
              <div className="relative max-w-2xl">
                <p className="eyebrow text-[#e8c97a]">Ready when you are</p>
                <h2
                  id="about-cta-heading"
                  className="display mt-4 text-4xl font-semibold leading-tight sm:text-5xl"
                >
                  Find the path that fits you.
                </h2>
                <p className="mt-4 max-w-[58ch] leading-7 text-white/85">
                  Start with a free CareerPath snapshot, or talk to a consultant
                  about your school, your team, or your next step.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/careerpath"
                    className={`inline-flex min-h-12 items-center gap-2 rounded-full bg-[#c9a34e] px-6 py-3 text-sm font-black text-[#16243d] transition-colors hover:bg-[#ead9ae] ${FOCUS_RING}`}
                  >
                    Start CareerPath <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/contact"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/50 px-6 py-3 text-sm font-black text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]"
                  >
                    Talk to us <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </PublicPageShell>
  );
}
