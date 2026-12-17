"use client";

import { useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Layers,
  Users,
  BookOpen,
  Zap,
  Brain,
  Target,
  Award,
  Settings,
  Shield,
  Lightbulb,
  Compass,
  Layout,
  Monitor,
  CheckCircle,
  Sparkles,
  Wand2,
  GraduationCap,
} from "lucide-react";
import { Link } from "wouter";
import { SiteNavigation } from "@/components/SiteNavigation";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { CTABand } from "@/components/CTABand";
import { Footer } from "@/components/Footer";
import { courseCatalog } from "@shared/courseCatalog";

const NAVY = "#101d35";
const GOLD = "#c9a34e";
const GOLD_DARK = "#8b5e14";
const CREAM = "#f7f3e8";
const INK = "#16243d";
const MUTED = "#4a566a";
const LIGHT_BORDER = "#16243d/10";

const SECTION_CONTAINER = {
  container: "container mx-auto px-4 sm:px-6 lg:px-8",
  head: (center = false) => `
    flex flex-wrap items-center justify-between gap-6 mb-14
    ${center ? "justify-center text-center" : ""}
  `,
  eyebrow: (color = GOLD_DARK) =>
    `text-[11px] font-black uppercase tracking-[.12em] text-[${color}]`,
  heading: (size = "text-4xl sm:text-5xl") =>
    `font-serif font-bold tracking-tight text-[${INK}] ${size}`,
};

function SectionHead({
  eyebrow,
  heading,
  center = false,
}: {
  eyebrow: string;
  heading: string;
  center?: boolean;
}) {
  return (
    <div className={SECTION_CONTAINER.head(center)}>
      <div>
        <p className={SECTION_CONTAINER.eyebrow()}>{eyebrow}</p>
        <h2 className={`${SECTION_CONTAINER.heading()}`}>{heading}</h2>
      </div>
      {center ? null : (
        <Link
          href="#"
          className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)] transition-colors hover:text-[#8b5e14]"
        >
          View all <ArrowRight size={12} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}

function StatCard({
  value,
  label,
  icon: Icon,
}: {
  value: string | number;
  label: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] p-4 bg-white">
      <div className="p-2 rounded bg-[var(--brand-muted)] text-[var(--brand)]">
        <Icon size={18} />
      </div>
      <div>
        <p className="text-[11px] font-black uppercase tracking-[.12em] text-[var(--muted-foreground)]">
          {label}
        </p>
        <span className="text-2xl font-bold text-[var(--foreground)]">{value}</span>
      </div>
    </div>
  );
}

function SolutionCard({
  icon: Icon,
  title,
  description,
  features,
  ctaLabel,
  ctaHref,
  accent,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  accent: string;
}) {
  return (
    <div className="group relative p-8 rounded-2xl border border-[var(--border)] bg-white transition-all hover:border-[var(--brand)]/50 hover:shadow-lg hover:shadow-[var(--brand)]/10">
      <div className="w-12 h-12 rounded-xl bg-[var(--brand)]/10 flex items-center justify-center mb-6 group-hover:bg-[var(--brand)] group-hover:text-[var(--foreground)] transition-colors">
        <Icon size={20} />
      </div>
      <h3 className="font-serif text-xl font-bold text-[var(--foreground)] leading-7 mb-3">
        {title}
      </h3>
      <p className="text-sm leading-7 text-[var(--muted-foreground)] mb-6">
        {description}
      </p>
      <div className="space-y-2 mb-6">
        {features.map((f, i) => (
          <div
            key={i}
            className="flex items-start gap-2 text-sm text-[var(--muted-foreground)]"
          >
            <span className="shrink-0 text-[var(--brand)]">•</span>
            {f}
          </div>
        ))}
      </div>
      <Link
        href={ctaHref}
        className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[var(--foreground)] transition-all hover:bg-[var(--brand)] hover:text-[var(--foreground)] hover:border-[var(--brand)]"
      >
        {ctaLabel} <ArrowRight size={12} aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function Home() {
  const featuredCourses = courseCatalog.slice(0, 4);

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      {/* SECTION 1 - Header & Navigation (Section 1) */}
      <SiteNavigation variant="public" hideSignup />

      {/* SECTION 2 - Hero */}
      <section
        className="relative overflow-hidden py-20 sm:py-28 lg:py-40"
        aria-labelledby="home-hero-heading"
      >
        <div className={SECTION_CONTAINER.container}>
          {/* Background glow */}
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_40%,var(--brand)/15,transparent_70%)]" />

          <div className="grid gap-8 sm:gap-12 items-center lg:grid-cols-2 lg:items-center">
            <div className="max-w-3xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#16243d]/20 bg-[#fffaf0] px-4 py-1.5 text-[11px] font-black uppercase tracking-[.12em] text-[#8b5e14] mb-6">
                <Sparkles size={14} className="text-[#c9a34e]" aria-hidden="true" />
                Profound IQ AI Tutor
              </div>
              <h1
                id="home-hero-heading"
                className="font-serif text-5xl font-bold tracking-[-.03em] leading-[1.05] text-[#16243d] sm:text-6xl lg:text-7xl"
              >
                Learn Smarter. Teach Better.<br />
                Discover Your Potential.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 sm:text-lg text-[#4a566a]">
                A connected AI-powered ecosystem for personalised learning,
                curriculum-aligned teaching, professional course creation and
                informed educational progression.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row justify-start gap-4">
                <Link
                  href="/discover"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#16243d] bg-[#16243d] px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20"
                >
                  Explore AI Learning <ArrowRight size={13} aria-hidden="true" />
                </Link>
                <Link
                  href="/courses"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] transition-all border-[#16243d] text-[#16243d] hover:bg-[#16243d]/5 hover:text-[#8b5e14]"
                >
                  Explore All Solutions
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-4 text-[11px] font-black uppercase tracking-[.1em] text-[#16243d]">
                <div className="h-px w-8 bg-[#16243d]/30" />
                <span>Curriculum-aligned · CBE · CBET · University</span>
                <div className="h-px w-8 bg-[#16243d]/30" />
              </div>
            </div>

            {/* Hero visual - ecosystem diagram */}
            <div className="relative h-64 lg:h-80 flex items-center justify-center">
              <div className="relative w-full max-w-md">
                {/* Central node */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-32 h-32 rounded-2xl border-2 border-[var(--brand)] bg-white/90 flex items-center justify-center shadow-2xl shadow-[var(--brand)]/20">
                    <Brain size={24} className="text-[var(--brand)]" />
                  </div>
                </div>
                {/* Four surrounding nodes */}
                <div className="absolute -top-8 -left-8 w-20 h-20 rounded-full border border-[var(--brand)]/30 bg-white flex items-center justify-center shadow-lg shadow-black/10 animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite]">
                  <Zap size={16} className="text-[var(--brand)]" />
                </div>
                <div className="absolute -top-8 -right-8 w-20 h-20 rounded-full border border-[var(--brand)]/30 bg-white flex items-center justify-center shadow-lg shadow-black/10 animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite]">
                  <Layout size={16} className="text-[var(--brand)]" />
                </div>
                <div className="absolute -bottom-8 -left-8 w-20 h-20 rounded-full border border-[var(--brand)]/30 bg-white flex items-center justify-center shadow-lg shadow-black/10 animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite]">
                  <Monitor size={16} className="text-[var(--brand)]" />
                </div>
                <div className="absolute -bottom-8 -right-8 w-20 h-20 rounded-full border border-[var(--brand)]/30 bg-white flex items-center justify-center shadow-lg shadow-black/10 animate-[pulse_3s_cubic-bezier(0.4,0,0.6,1)_infinite]">
                  <CheckCircle size={16} className="text-[var(--brand)]" />
                </div>
                {/* Connecting lines */}
                <div className="absolute inset-0">
                  <line
                    x1="50%"
                    y1="50%"
                    x2="0%"
                    y2="0%"
                    stroke="var(--brand)"
                    strokeWidth="1"
                    strokeOpacity="30"
                    className="absolute"
                  />
                  <line
                    x1="50%"
                    y1="50%"
                    x2="100%"
                    y2="0%"
                    stroke="var(--brand)"
                    strokeWidth="1"
                    strokeOpacity="30"
                    className="absolute"
                  />
                  <line
                    x1="50%"
                    y1="50%"
                    x2="0%"
                    y2="100%"
                    stroke="var(--brand)"
                    strokeWidth="1"
                    strokeOpacity="30"
                    className="absolute"
                  />
                  <line
                    x1="50%"
                    y1="50%"
                    x2="100%"
                    y2="100%"
                    stroke="var(--brand)"
                    strokeWidth="1"
                    strokeOpacity="30"
                    className="absolute"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 - Trust & Value Proposition */}
      <section className="py-20 sm:py-24 border-y border-[var(--border)]">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="The Profound IQ Ecosystem"
            heading="One Intelligent Ecosystem. Multiple Possibilities."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: "Personalised AI Tutoring",
                desc: "AI tutoring that adapts to your level, curriculum and progress — guided explanations, examples and feedback.",
              },
              {
                label: "Curriculum-Aligned Teaching",
                desc: "Scheme of work, lesson plans and authentic assessments built around CBE, CBET and university outcomes.",
              },
              {
                label: "Professional Course Creation",
                desc: "Generate course structure, lessons, materials and assessments — then publish and commercialise through the LMS.",
              },
              {
                label: "Educational Pathway Guidance",
                desc: "Junior-to-senior and senior-to-tertiary recommendations informed by academic performance, competencies and psychometrics.",
              },
              {
                label: "Institutional Intelligence",
                desc: "Multi-tenant institution management with class enrolment, teacher assignments and institutional analytics.",
              },
              {
                label: "Existing LMS Integration",
                desc: "Built on the existing course catalogue, enrolments, payments, subscriptions and certificates — no parallel system.",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl border border-[var(--border)] bg-white hover:shadow-md transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[var(--brand)]/10 flex items-center justify-center mb-4">
                  <ShieldCheck size={18} className="text-[var(--brand)]" />
                </div>
                <h4 className="font-serif text-lg font-bold text-[var(--foreground)] leading-7 mb-2">
                  {item.label}
                </h4>
                <p className="text-sm leading-7 text-[var(--muted-foreground)]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4 - Four Core Solution Areas */}
      <section className="py-20 sm:py-24">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="Core Solution Areas"
            heading="Everything You Need to Learn, Teach and Grow"
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <SolutionCard
              icon={BookOpen}
              title="AI Learning"
              description="Personalised learning that adapts to your level, curriculum, interests and progress."
              features={[
                "AI Personal Tutor",
                "AI Study Assistant",
                "Document Tutor",
                "AI Assessments",
                "Adaptive Learning",
                "Study Planner",
              ]}
              ctaLabel="Explore AI Learning"
              ctaHref="/discover"
              accent="bg-blue-50"
            />
            <SolutionCard
              icon={Layers}
              title="AI Teaching Intelligence"
              description="Curriculum planning, lesson development, teaching resources and learner performance analysis."
              features={[
                "Scheme of Work Generator",
                "Lesson Plan Generator",
                "Teaching Resources",
                "Authentic Assessment Studio",
                "Rubric Generator",
                "Assessment Intelligence",
              ]}
              ctaLabel="Explore AI Teaching"
              ctaHref="/TeachingIntelligence"
              accent="bg-teal-50"
            />
            <SolutionCard
              icon={Wand2}
              title="AI Course Creation Studio"
              description="Generate course structure, lessons, materials, assessments and commercial packaging — then publish."
              features={[
                "AI Course Generator",
                "Module & Lesson Generation",
                "Learning Material Creation",
                "Quality Review & Approval",
                "Publishing & Commercialization",
                "Version Control",
              ]}
              ctaLabel="Explore Course Studio"
              ctaHref="/CourseCreationStudio"
              accent="bg-purple-50"
            />
            <SolutionCard
              icon={Compass}
              title="AI Pathway Guidance"
              description="Informed educational progression from junior to senior school and senior school to tertiary programmes."
              features={[
                "Junior to Senior School Pathways",
                "Senior School to University",
                "College & TVET Matching",
                "Psychometric Insights",
                "Eligibility Analysis",
                "Preparation Plans",
              ]}
              ctaLabel="Explore Guidance"
              ctaHref="/PathwayGuidance"
              accent="bg-emerald-50"
            />
          </div>
        </div>
      </section>

      {/* SECTION 5 - AI Personal Tutor Feature Showcase */}
      <section className="py-20 sm:py-24 bg-[#16243d] text-[#f7f3e8]">
        <div className={SECTION_CONTAINER.container}>
          <div className="grid gap-8 sm:gap-12 items-center lg:grid-cols-2 lg:items-center">
            <div className="max-w-3xl">
              <SectionHead
                eyebrow="AI Personal Tutor"
                heading="A Personal AI Tutor That Understands How You Learn"
                center={false}
              />
              <p className="mt-6 max-w-xl text-base leading-8 sm:text-lg text-[#c3cedd]/90">
                Go beyond searching for answers. Learn through guided
                explanations, practical examples, interactive questions and
                personalised feedback that adapts to your pace.
              </p>
              <div className="mt-8 space-y-3">
                {[
                  "Contextualised to your curriculum, level, subject and course",
                  "Guided explanations with practical examples",
                  "Interactive questions with immediate feedback",
                  "Identifies knowledge gaps and recommends next steps",
                  "Tracks mastery and adapts difficulty automatically",
                ].map((f, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <CheckCircle size={14} className="shrink-0 text-[var(--brand)] mt-0.5" />
                    <span className="text-sm text-[#c3cedd]">{f}</span>
                  </div>
                ))}
              </div>
              <Button asChild variant="brand" className="mt-6 w-full sm:w-auto">
                <Link href="/AITutorDashboard">
                  Experience AI Learning <ArrowRight size={13} aria-hidden="true" />
                </Link>
              </Button>
            </div>
            <div className="relative h-64 lg:h-80">
              <div className="absolute inset-0 bg-[#0d1a2f] rounded-2xl border border-[#c9a34e]/30 shadow-2xl shadow-black/20">
                <div className="absolute inset-0 bg-gradient-to-r from-[#101d35]/80 to-[#101d35]/20 rounded-2xl" />
              </div>
              <div className="absolute inset-4 rounded-xl border border-white/10 bg-[#0d1a2f]/60 p-4 shadow-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                    <Brain size={14} className="text-[var(--brand)]" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">AI Personal Tutor</p>
                    <p className="text-[10px] text-[#c3cedd]/70">Mathematics · Grade 10</p>
                  </div>
                </div>
                <div className="h-32 bg-[#f7f3e8] rounded-lg p-4 text-[#16243d] text-sm leading-6 font-serif italic">
                  "The quadratic formula isn't just something to memorise — it's
                  a tool for solving any equation where x² appears. Let's work
                  through an example together."
                </div>
                <div className="mt-4 flex items-center gap-2 text-xs text-[#c3cedd]">
                  <div className="h-2 w-2 rounded-full bg-[#8b5e14] animate-pulse" />
                  <span>Tutor is typing...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 6 - Curriculum-Aligned Learning */}
      <section className="py-20 sm:py-24 border-y border-[var(--border)]">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="Curriculum-Aligned Learning"
            heading="Learning Designed Around the Curriculum"
          />
          <p className="max-w-2xl text-sm leading-7 text-[var(--muted-foreground)] mb-12">
            Profound IQ connects AI-powered education to structured learning
            frameworks, curriculum outcomes and competency development — without
            misrepresenting generic professional courses as officially approved
            curriculum.
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "CBE — School Education",
                desc: "Competency-Based Education for Kenyan school learners from pre-primary through senior school.",
                levels: ["PP1–PP2", "G1–G12", "Junior School", "Senior School"],
                pathways: [
                  "STEM",
                  "Social Sciences",
                  "Arts & Sports Science",
                ],
                badge: "CBE",
              },
              {
                title: "CBET — TVET Education",
                desc: "Competency-Based Education and Training for technical and vocational learners focused on workplace readiness.",
                levels: ["Level 1–6", "Competency Units", "Practical Skills"],
                pathways: [
                  "Performance Criteria",
                  "Knowledge Requirements",
                  "Workplace Learning",
                ],
                badge: "CBET",
              },
              {
                title: "University & Higher Education",
                desc: "Outcomes-based programmes with course outcomes, topics, teaching activities and assessment methods.",
                levels: ["Certificate", "Diploma", "Bachelor", "Masters", "PhD"],
                pathways: [
                  "Course Units",
                  "Programme Outcomes",
                  "Graduation Requirements",
                ],
                badge: "UNIVERSITY",
              },
            ].map((item, i) => (
              <div
                key={i}
                className="p-6 rounded-2xl border border-[var(--border)] bg-white hover:shadow-md transition-colors"
              >
                <div className="flex items-start gap-3 mb-4">
                  <div className="h-8 w-8 rounded-lg bg-[var(--brand)]/10 flex items-center justify-center">
                    <Shield size={16} className="text-[var(--brand)]" />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-[.1em] text-[var(--brand)] ml-auto">
                    {item.badge}
                  </span>
                </div>
                <h4 className="font-serif text-lg font-bold text-[var(--foreground)] leading-7 mb-2 sm:text-xl">
                  {item.title}
                </h4>
                <p className="text-sm leading-7 text-[var(--muted-foreground)] mb-4">
                  {item.desc}
                </p>
                <div className="space-y-1">
                  <p className="text-[10px] font-black uppercase tracking-[.08em] text-[var(--muted-foreground)]">
                    Levels
                  </p>
                  <ul className="text-sm text-[var(--foreground)] space-y-1">
                    {item.levels.map((l, j) => (
                      <li key={j}>• {l}</li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[10px] font-black uppercase tracking-[.08em] text-[var(--muted-foreground)]">
                    Frameworks
                  </p>
                  <ul className="text-sm text-[var(--foreground)] space-y-1">
                    {item.pathways.map((p, j) => (
                      <li key={j}>• {p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <Button
              variant="outline"
              className="border-[var(--border)] text-[var(--foreground)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
            >
              Explore Curriculum-Aligned Learning <ArrowRight size={13} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 7 - AI Teaching Intelligence Showcase */}
      <section className="py-20 sm:py-24 bg-[#f7f3e8]">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="AI Teaching Intelligence"
            heading="Plan, Teach, Assess and Improve with Intelligence"
          />
          <p className="max-w-2xl text-sm leading-7 text-[var(--muted-foreground)] mb-12">
            Empower educators with intelligent tools for curriculum planning,
            lesson development, assessment and learner performance analysis —
            all within a single integrated workflow.
          </p>
          <div className="flex items-center justify-center">
            <div className="w-full max-w-3xl">
              <div className="flex flex-col gap-4">
                {[
                  { step: "1", title: "Scheme of Work", desc: "Generate framework-aligned schemes of work by term or semester." },
                  { step: "2", title: "Lesson Plans", desc: "Create detailed, publishable lesson plans with objectives and activities." },
                  { step: "3", title: "Teaching Resources", desc: "Generate learner guides, instructor guides, slides and workbooks." },
                  { step: "4", title: "Authentic Assessment", desc: "Build projects, portfolios and practical demonstrations with rubrics." },
                  { step: "5", title: "Performance Analysis", desc: "Analyse assessment results, identify reteaching needs and remediate." },
                ].map((s, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="shrink-0 w-8 h-8 rounded-full border border-[var(--brand)] bg-white flex items-center justify-center text-[var(--brand)] font-bold text-sm">
                      {s.step}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[var(--foreground)]">{s.title}</p>
                      <p className="text-sm text-[var(--muted-foreground)]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-12 flex justify-center">
            <Button asChild variant="brand" className="w-full sm:w-auto">
              <Link href="/TeachingIntelligence">
                Explore Teaching Intelligence <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 8 - Educational Transition & Pathway Guidance */}
      <section className="py-20 sm:py-24">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="Educational Transition Guidance"
            heading="Helping Every Learner Find Their Next Step"
          />
          <p className="max-w-2xl text-sm leading-7 text-[var(--muted-foreground)] mb-12">
            Make educational progression decisions with greater clarity through
            a combination of academic performance, competencies, interests and
            authorised psychometric insights. Recommendations are guidance
            tools and do not guarantee admission or replace official
            institutional entry requirements.
          </p>
          <div className="grid gap-6 sm:grid-cols-2">
            {/* Panel A */}
            <div className="p-8 rounded-2xl border border-[var(--border)] bg-white">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--brand)]/10 flex items-center justify-center">
                  <GraduationCap size={18} className="text-[var(--brand)]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[.1em] text-[var(--brand)] ml-auto">
                  Transition A
                </span>
              </div>
              <h4 className="font-serif text-xl font-bold text-[var(--foreground)] leading-7 mb-2">
                Discover Your Senior School Pathway
              </h4>
              <p className="text-sm leading-7 text-[var(--muted-foreground)] mb-4">
                Support Grade 9 learners in exploring the most appropriate
                Senior School pathways using academic performance, demonstrated
                competencies, interests and authorised psychometric insights.
              </p>
              <div className="space-y-2 mb-6">
                {["STEM", "Social Sciences", "Arts & Sports Science"].map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                    <span className="shrink-0 text-[var(--brand)]">•</span>
                    {p}
                  </div>
                ))}
              </div>
              <ul className="space-y-1 text-sm text-[var(--muted-foreground)] mb-6">
                <li>• Learner profile analysis</li>
                <li>• Pathway recommendations</li>
                <li>• Subject combination guidance</li>
                <li>• Alternative pathways</li>
                <li>• Preparation plans</li>
              </ul>
              <Link
                href="/PathwayGuidance"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[var(--foreground)] transition-all hover:bg-[var(--brand)] hover:text-[var(--foreground)] hover:border-[var(--brand)]"
              >
                Explore Senior School Pathways <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
            {/* Panel B */}
            <div className="p-8 rounded-2xl border border-[var(--border)] bg-white">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-[var(--brand)]/10 flex items-center justify-center">
                  <Target size={18} className="text-[var(--brand)]" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[.1em] text-[var(--brand)] ml-auto">
                  Transition B
                </span>
              </div>
              <h4 className="font-serif text-xl font-bold text-[var(--foreground)] leading-7 mb-2">
                Find the Right Course. Build Your Future.
              </h4>
              <p className="text-sm leading-7 text-[var(--muted-foreground)] mb-4">
                Help Senior School learners explore university degrees,
                diplomas, certificates and TVET programmes aligned with
                academic qualifications, interests, competencies and career
                aspirations.
              </p>
              <div className="space-y-2 mb-6">
                {["University Degrees", "Diplomas & Certificates", "TVET & CBET Programmes", "Professional Programmes"].map((p, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-[var(--foreground)]">
                    <span className="shrink-0 text-[var(--brand)]">•</span>
                    {p}
                  </div>
                ))}
              </div>
              <ul className="space-y-1 text-sm text-[var(--muted-foreground)] mb-6">
                <li>• Academic eligibility analysis</li>
                <li>• Institution comparison</li>
                <li>• Career progression opportunities</li>
                <li>• Alternative programme options</li>
              </ul>
              <Link
                href="/PathwayGuidance"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[var(--foreground)] transition-all hover:bg-[var(--brand)] hover:text-[var(--foreground)] hover:border-[var(--brand)]"
              >
                Explore Course Guidance <ArrowRight size={12} aria-hidden="true" />
              </Link>
              <p className="mt-6 text-[9px] text-[var(--muted-foreground)] leading-relaxed">
                Psychometric suitability is guidance only — it does not replace
                academic admission eligibility or official entry requirements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 9 - AI Course Creation & Commercialization */}
      <section className="py-20 sm:py-24 border-y border-[var(--border)]">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="AI Course Creation & Commercialization"
            heading="Turn Knowledge into Learning Experiences"
          />
          <p className="max-w-2xl text-sm leading-7 text-[var(--muted-foreground)] mb-12">
            Create professional online courses with intelligent content
            development, structured learning experiences and integrated
            publishing workflows — all through the existing LMS.
          </p>
          <div className="flex items-center justify-center">
            <div className="w-full max-w-3xl">
              <div className="flex flex-col gap-3">
                {[
                  { step: "1", title: "Course Idea", desc: "Capture subject, audience, level, duration and prerequisites." },
                  { step: "2", title: "Course Structure", desc: "AI generates modules, lessons and content outline." },
                  { step: "3", title: "Lesson Generation", desc: "Detailed content with examples, case studies, quizzes and assignments." },
                  { step: "4", title: "Quality Review", desc: "Editable AI quality report covering alignment, completeness and accuracy." },
                  { step: "5", title: "Human Editing", desc: "Review and edit AI-generated content before approval." },
                  { step: "6", title: "Commercialize", desc: "Configure pricing, coupons, sales page and SEO metadata." },
                  { step: "7", title: "Publish", desc: "Publish through the existing LMS catalogue with version control." },
                ].map((s, i) => (
                  <div key={i} className="flex items-start gap-4">
                    <div className="shrink-0 w-8 h-8 rounded-full border border-[var(--brand)] bg-white flex items-center justify-center text-[var(--brand)] font-bold text-sm">
                      {s.step}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[var(--foreground)]">{s.title}</p>
                      <p className="text-sm text-[var(--muted-foreground)]">{s.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-12 flex justify-center">
            <Button asChild variant="brand" className="w-full sm:w-auto">
              <Link href="/CourseCreationStudio">
                Create Your Course <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* SECTION 10 - Existing Online Course Catalogue */}
      <section className="py-20 sm:py-24">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="Existing Course Catalogue"
            heading="Explore Courses. Build Your Future."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.map((course) => (
              <article
                key={course.slug}
                className="rounded-2xl border border-[var(--border)] bg-white p-6 sm:p-8 shadow-sm"
              >
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[10px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                    {course.category}
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/20 bg-[#fffaf0] px-2.5 py-0.5 text-[10px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                    {course.skillLevel}
                  </span>
                </div>
                <h4 className="font-serif text-lg font-bold tracking-tight text-[var(--foreground)] leading-7 sm:text-lg mb-3">
                  {course.title}
                </h4>
                <p className="text-sm leading-7 text-[var(--muted-foreground)] mb-4">
                  {course.strapline}
                </p>
                <div className="mt-auto pt-4 border-t border-[var(--border)]/50">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[var(--foreground)]">
                      KES {course.priceKes.toLocaleString()}
                    </span>
                    <Link
                      href={`/courses/${course.slug}`}
                      className="text-[10px] font-bold uppercase tracking-[.08em] text-[var(--brand)]"
                    >
                      View course <ArrowRight size={10} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="mt-12 flex justify-center">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[var(--foreground)] transition-all hover:bg-[var(--brand)] hover:text-[var(--foreground)] hover:border-[var(--brand)]"
            >
              Browse All Courses <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 11 - Who Can Benefit */}
      <section className="py-20 sm:py-24 bg-[#16243d] text-[#f7f3e8]">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="Who Can Benefit?"
            heading="Designed for Every Stage of Growth"
            center={true}
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: "Learners",
                desc: "Learn independently, improve performance and prepare for your next educational milestone.",
                icon: BookOpen,
              },
              {
                title: "Teachers",
                desc: "Plan, teach, assess and support learners more effectively with intelligent tools.",
                icon: GraduationCap,
              },
              {
                title: "Course Creators",
                desc: "Transform expertise into structured digital learning products and commercialise them.",
                icon: Monitor,
              },
              {
                title: "Institutions",
                desc: "Strengthen teaching, learning, curriculum delivery and institutional intelligence.",
                icon: Users,
              },
            ].map((a, i) => (
              <div
                key={i}
                className="p-8 rounded-2xl border border-[var(--border)]/30 bg-white/10 hover:border-[var(--brand)]/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-[var(--brand)]/20 flex items-center justify-center mb-4">
                  <Award size={18} className="text-[var(--brand)]" />
                </div>
                <h4 className="font-serif text-lg font-bold text-[#f7f3e8] leading-7 mb-2 sm:text-xl">
                  {a.title}
                </h4>
                <p className="text-sm leading-7 text-[#c3cedd]/80">
                  {a.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 12 - Why Profound IQ */}
      <section className="py-20 sm:py-24">
        <div className={SECTION_CONTAINER.container}>
          <SectionHead
            eyebrow="Why Profound IQ?"
            heading="More Than Learning. A Complete Growth Ecosystem."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Curriculum-first intelligence",
              "Personalised AI tutoring",
              "Competency-focused education",
              "Intelligent assessment & feedback",
              "Integrated teaching tools",
              "Professional course creation",
              "Evidence-based guidance",
              "Connected learning experiences",
            ].map((d, i) => (
              <div key={i} className="p-6 rounded-2xl border border-[var(--border)] bg-white flex flex-col items-center text-center hover:shadow-md transition-colors">
                <div className="w-10 h-10 rounded-full bg-[var(--brand)]/10 flex items-center justify-center mb-4">
                  <Award size={16} className="text-[var(--brand)]" />
                </div>
                <p className="text-sm font-medium text-[var(--foreground)] leading-6">
                  {d}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 13 - Final CTA */}
      <CTABand
        headline="Your Next Level Begins Here."
        subhead="Whether you are learning, teaching, creating courses or exploring your educational future, Profound IQ gives you intelligent tools to move forward."
        primaryLabel="Get Started"
        primaryHref="/discover"
        secondaryLabel="Explore Our Courses"
        secondaryHref="/courses"
        inverted
      />

      {/* SECTION 14 - Footer */}
      <Footer />
    </div>
  );
}
