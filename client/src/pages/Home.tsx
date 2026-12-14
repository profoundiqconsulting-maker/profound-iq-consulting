/* Profound IQ Consulting — corporate homepage (/).
 *
 * Redesigned to position Profound IQ Consulting as the parent organisation
 * while making Profound IQ Academy a prominent service division.
 *
 * All course metadata is read from the real published catalogue — no
 * invented courses, pricing, enrolment statistics or testimonials.
 */
import { useState } from "react";
import { ArrowRight, GraduationCap, BriefcaseBusiness, Compass, Sparkles } from "lucide-react";
import { Link } from "wouter";
import { SiteNavigation } from "@/components/SiteNavigation";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { CTABand } from "@/components/CTABand";
import { PathwayCard } from "@/components/academy/PathwayCard";
import { ACADEMY_PATHWAYS } from "@/lib/academyPathways";
import { courseCatalog } from "@shared/courseCatalog";

const IMPACT_AREAS = [
  {
    label: "Education and Professional Learning",
    description:
      "Learning programmes, professional courses and certificates from Junior School through professional life.",
    href: "/academy",
    image: "/assets/report/hero-classroom.jpg",
    alt: "Students engaged in classroom learning",
  },
  {
    label: "Consulting and Organisational Development",
    description:
      "Transformation consulting — leadership, workforce development and capability building.",
    href: "/services",
    image: "/assets/about/office.jpg",
    alt: "Professional consulting team meeting",
  },
  {
    label: "Psychometrics and Assessments",
    description:
      "Validated psychometric and career assessments, including CareerPath and subject matching.",
    href: "/psychometrics",
    image: "/assets/report/focused-study.jpg",
    alt: "Student focused on assessment work",
  },
  {
    label: "Research and Insights",
    description:
      "Organisational and educational research with published insights.",
    href: "/blog",
    image: "/assets/report/science-lab.jpg",
    alt: "Research team working together",
  },
  {
    label: "Career Development",
    description:
      "Assessment-led career guidance for learners and professionals.",
    href: "/assessment",
    image: "/assets/about/students-laptop.jpg",
    alt: "Career development and skills training",
  },
] as const;

const CONSULTING_SERVICES = [
  {
    label: "Organisational development",
    image: "/assets/about/office.jpg",
    alt: "Organisational development team meeting",
  },
  {
    label: "Leadership and management development",
    image: "/assets/about/team-stephen-mwihaki.jpg",
    alt: "Leadership development session",
  },
  {
    label: "Consulting",
    image: "/assets/about/workshop.jpg",
    alt: "Consulting workshop in progress",
  },
  {
    label: "Research",
    image: "/assets/report/science-lab.jpg",
    alt: "Research and insights team",
  },
  {
    label: "Psychometric services",
    image: "/assets/report/focused-study.jpg",
    alt: "Psychometric assessment",
  },
  {
    label: "Assessment solutions",
    image: "/assets/report/art-making.jpg",
    alt: "Assessment and evaluation",
  },
] as const;

const WHY_PROFOUND_IQ = [
  "Practical and transformational learning",
  "Evidence-informed approaches",
  "Human potential development",
  "Professional excellence",
  "Market-relevant knowledge",
  "Organisational impact",
] as const;

const FEATURED_PROFESSIONAL_SLUGS = [
  "lead-with-clarity",
  "strategic-growth-mindset",
  "professional-presence-influence",
  "from-insight-to-action",
] as const;

function featuredCourse(slug: string) {
  return courseCatalog.find(item => item.slug === slug);
}

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      <SiteNavigation variant="public" hideSignup />

      {/* Section 1: Premium hero */}
      <section
        className="relative overflow-hidden border-b border-[#16243d]/20 py-20 sm:py-28 lg:py-36"
        aria-labelledby="home-hero-heading"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:gap-12 items-center lg:grid-cols-2 lg:items-center">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#16243d]/20 bg-[#fffaf0] px-4 py-1.5 text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14] mb-6">
                <Sparkles size={14} className="text-[#c9a34e]" aria-hidden="true" />
                Profound IQ Consulting
              </div>
              <h1 id="home-hero-heading" className="font-serif text-5xl font-bold tracking-[-.03em] leading-[1.05] text-[#16243d] sm:text-6xl lg:text-7xl">
                Unlocking Human and Organisational<span className="block text-[#8b5e14]"> Potential.</span>
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 sm:text-lg text-[#4a566a]">
                Through transformational learning, professional development,
                consulting, research and psychometric insight, we help
                individuals and organisations turn potential into purposeful
                impact.
              </p>
              <p className="mt-4 inline text-[11px] font-black uppercase tracking-[.15em] text-[#16243d]">
                Clarity is a capability.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row justify-start gap-4">
                <Link
                  href="/academy"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#16243d] bg-[#16243d] px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20 btn-text-fluid-base"
                >
                  Explore Profound IQ Academy <ArrowRight size={13} aria-hidden="true" />
                </Link>
                <Link
                  href="/services"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] transition-all border-[#16243d] text-[#16243d] hover:bg-[#16243d]/5 hover:text-[#8b5e14] btn-text-fluid-base"
                >
                  Discover Our Consulting Services
                </Link>
              </div>
            </div>
            <div className="hidden lg:block relative h-64 lg:h-80">
              <img
                src="/assets/about/hero-team.jpg"
                alt="Profound IQ Consulting team"
                className="h-full w-full object-cover rounded-3xl border border-[#16243d]/20 shadow-lg shadow-[#16243d]/20"
                loading="lazy"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Our areas of impact */}
      <section className="py-20 sm:py-24 border-y border-[#16243d]/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 mb-14">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Our areas of impact
              </p>
              <h2 className="font-serif text-4xl font-bold tracking-tight text-[#16243d] sm:text-5xl">
                What we do
              </h2>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {IMPACT_AREAS.map(area => (
              <article
                key={area.label}
                className="rounded-3xl border border-[#16243d]/15 bg-white p-8 sm:p-10 shadow-sm hover:shadow-md transition-all"
              >
                <div className="relative h-32 mb-6 rounded-2xl overflow-hidden border border-[#16243d]/10 bg-[#f7f3e8]">
                  <img
                    src={area.image}
                    alt={area.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <h3 className="font-serif text-xl font-bold text-[#16243d] leading-7 sm:text-2xl">
                  {area.label}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[#4a566a]">
                  {area.description}
                </p>
                <Link
                  href={area.href}
                  className="mt-4 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)] transition-colors hover:text-[#8b5e14]"
                >
                  Go to {area.label} <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Introducing Profound IQ Academy */}
      <section className="py-20 sm:py-24 bg-[#16243d] text-[#f7f3e8]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <p className="inline-flex items-center gap-2 rounded-full border border-[#c9a34e]/30 bg-[#16243d]/80 px-4 py-1.5 text-[11px] font-black uppercase tracking-[.12em] text-[#e8c97a] mb-6">
              Profound IQ Academy
            </p>
            <h2 className="font-serif text-5xl font-bold tracking-[-.03em] leading-[1.05] text-[#f7f3e8] sm:text-6xl">
              Learning for Every Stage of Your Journey.
            </h2>
            <p className="mt-6 max-w-xl mx-auto text-base leading-8 sm:text-lg text-[#e1e7f0]/90">
              From foundational learning and future readiness to professional
              excellence, Profound IQ Academy provides learning opportunities
              designed to help individuals discover, develop and maximise
              their potential.
            </p>
          </div>

          <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:max-w-[1200px] lg:mx-auto">
            {ACADEMY_PATHWAYS.map(pathway => (
              <PathwayCard key={pathway.id} pathway={pathway} />
            ))}
          </div>

          <div className="mt-16 flex justify-center">
            <Link
              href="/academy"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-[#c9a34e] bg-[#c9a34e] px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition-all hover:bg-[#b38e3f] hover:shadow-lg hover:shadow-[#c9a34e]/30"
            >
              Visit the Academy <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 4: Featured professional courses */}
      <section className="py-20 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 mb-14">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Professional Academy
              </p>
              <h2 className="font-serif text-4xl font-bold tracking-tight text-[#16243d] sm:text-5xl">
                Featured professional courses
              </h2>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)] transition-colors hover:text-[#8b5e14]"
            >
              Browse all courses <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURED_PROFESSIONAL_SLUGS.map(slug => {
              const course = featuredCourse(slug);
              if (!course) return null;
              return (
                <article
                  key={slug}
                  className="rounded-3xl border border-[#16243d]/15 bg-white p-8 sm:p-10 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-4">
                    <span className="text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                      {course.category}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/20 bg-[#fffaf0] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                      {course.skillLevel}
                    </span>
                  </div>
                  <h4 className="font-serif text-xl font-bold tracking-tight text-[#16243d] leading-7 sm:text-lg">
                    {course.title}
                  </h4>
                  <p className="mt-4 text-sm leading-7 text-[#4a566a]">
                    {course.strapline}
                  </p>
                  <p className="mt-auto text-[11px] font-bold text-[#16243d] leading-6">
                    KES {course.priceKes.toLocaleString()}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 5: Consulting and organisational solutions */}
      <section className="py-20 sm:py-24 border-y border-[#16243d]/10 bg-[#f7f3e8]">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 mb-14">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Profound IQ Consulting
              </p>
              <h2 className="font-serif text-4xl font-bold tracking-tight text-[#16243d] sm:text-5xl">
                Consulting and organisational solutions
              </h2>
            </div>
          </div>
          <p className="max-w-2xl text-sm leading-7 text-[#4a566a] mb-12">
            The parent organisation works directly with organisations and
            individuals across consulting, research, psychometrics and
            assessment — services that sit alongside the Academy's learning
            programmes.
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CONSULTING_SERVICES.map(service => (
              <div
                key={service.label}
                className="rounded-2xl border border-[#16243d]/15 bg-white p-6 sm:p-7 shadow-sm"
              >
                <div className="relative h-20 mb-4 rounded-xl overflow-hidden border border-[#16243d]/10 bg-[#f7f3e8]">
                  <img
                    src={service.image}
                    alt={service.alt}
                    className="h-full w-full object-cover"
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <span className="text-[11px] font-black uppercase tracking-[.08em] text-[#16243d]">
                  {service.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: Why Profound IQ */}
      <section className="py-20 sm:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-6 mb-14">
            <div>
              <p className="text-[12px] font-black uppercase tracking-[.14em] text-[#5d4613]">
                Our position
              </p>
              <h2 className="font-serif text-4xl font-bold tracking-tight text-[#16243d] sm:text-5xl">
                Why Profound IQ
              </h2>
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {WHY_PROFOUND_IQ.map(theme => (
              <div
                key={theme}
                className="rounded-2xl border border-[#16243d]/15 bg-white p-8 sm:p-10 shadow-sm flex flex-col items-center text-center hover:shadow-md transition-all"
              >
                <span className="text-[12px] font-bold uppercase tracking-[.14em] text-[#8b5e14] mb-3 block">
                  {theme}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 8: Final calls to action */}
      <CTABand
        headline="Begin your journey today"
        subhead="Explore learning through Profound IQ Academy or discover our consulting, research and psychometric services."
        primaryLabel="Explore the Academy"
        primaryHref="/academy"
        secondaryLabel="Discover consulting services"
        secondaryHref="/services"
        inverted
      />
    </div>
  );
}

