/* Profound IQ Academy — Professional Services page: /academy/professional/services
 *
 * Lists the services offered to professionals through Profound IQ Academy,
 * with links into the professional portal and course catalogue.
 */
import { Link } from "wouter";
import {
  ArrowRight,
  BriefcaseBusiness,
  GraduationCap,
  Laptop,
  Layers,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { PublicPageShell } from "@/components/PublicPageShell";
import { Button } from "@/components/ui/button";

type ProfessionalService = {
  title: string;
  tag: string;
  body: string;
  icon: React.ElementType;
  audience: string;
  price: string;
  href: string;
};

const PROFESSIONAL_SERVICES: ProfessionalService[] = [
  {
    title: "Leadership & Management Development",
    tag: "Executive capability",
    body: "Build leadership presence, decision-making, and team management skills through structured coaching and applied practice.",
    icon: BriefcaseBusiness,
    audience: "Managers, team leads, department heads",
    price: "KES 4,999",
    href: "/courses/lead-with-clarity",
  },
  {
    title: "Business & Entrepreneurship",
    tag: "Venture building",
    body: "Learn how to validate ideas, build business models, acquire customers, and manage operations for sustainable growth.",
    icon: Layers,
    audience: "Founders, aspiring entrepreneurs, small business owners",
    price: "KES 4,999",
    href: "/courses/strategic-growth-mindset",
  },
  {
    title: "Project Management",
    tag: "Delivery excellence",
    body: "Plan, execute, and close projects on time and within scope using proven frameworks and practical tools.",
    icon: TrendingUp,
    audience: "Project coordinators, operations staff, team leads",
    price: "KES 4,999",
    href: "/courses/professional-presence-influence",
  },
  {
    title: "Financial Management",
    tag: "Money mastery",
    body: "Understand budgeting, cash flow, financial statements, and investment principles to make sound business decisions.",
    icon: Laptop,
    audience: "Finance officers, budget holders, business owners",
    price: "KES 4,999",
    href: "/courses/from-insight-to-action",
  },
  {
    title: "Personal Development",
    tag: "Self mastery",
    body: "Develop confidence, emotional intelligence, time management, and personal effectiveness for workplace success.",
    icon: GraduationCap,
    audience: "Early-career professionals, recent graduates",
    price: "KES 3,999",
    href: "/courses/personal-growth-self-discovery",
  },
  {
    title: "Career Development",
    tag: "Career advancement",
    body: "Map career paths, build professional networks, craft CVs and interview skills, and navigate job transitions.",
    icon: UsersRound,
    audience: "Job seekers, career changers, recent graduates",
    price: "KES 3,999",
    href: "/courses/building-a-growth-mindset",
  },
];

export default function ProfessionalServices() {
  return (
    <PublicPageShell
      eyebrow="Profound IQ Academy · Professional Academy"
      title="Professional Services"
      intro="Practical programmes for working professionals who want to build expertise, advance their careers, and create impact."
      hideHero
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Academy", href: "/academy" },
        { label: "Professional Academy", href: "/academy/professional" },
        { label: "Services" },
      ]}
    >
      <section className="py-16 sm:py-20 border-b border-[#16243d]/10">
        <div className="container px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-12">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Professional services
              </p>
              <h2 className="font-serif text-4xl font-bold tracking-tight text-[#16243d] sm:text-5xl">
                Services for Professionals
              </h2>
            </div>
            <Link
              href="/portal/professional/dashboard"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-[#16243d] px-6 py-3 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20"
            >
              Enter Professional Portal <ArrowRight size={13} aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {PROFESSIONAL_SERVICES.map(service => (
              <article
                key={service.title}
                className="rounded-3xl border border-[#16243d]/15 bg-white p-6 sm:p-8 shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                    {service.tag}
                  </span>
                  <span className="ml-auto text-[10px] font-bold uppercase tracking-[.08em] text-[#16243d]">
                    {service.price}
                  </span>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ead9ae]/40 text-[var(--brand)] mb-4">
                  <service.icon size={18} aria-hidden="true" />
                </div>
                <h4 className="font-serif text-xl font-bold tracking-tight text-[#16243d] leading-7 sm:text-lg">
                  {service.title}
                </h4>
                <p className="mt-3 text-sm leading-7 text-[#4a566a]">
                  {service.body}
                </p>
                <p className="mt-4 text-[10px] font-black uppercase tracking-[.08em] text-[#5d4613]">
                  {service.audience}
                </p>
                <Link
                  href={service.href}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#16243d]/15 px-3 py-2 text-[11px] font-black uppercase tracking-[.10em] text-[#16243d] transition-colors hover:bg-[#f7f3e8]"
                >
                  Explore <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 sm:py-24">
        <div className="container px-4 sm:px-6">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
              Ready to advance?
            </p>
            <h2 className="font-serif text-4xl font-bold tracking-tight text-[#16243d] sm:text-5xl">
              Build Your Professional Expertise
            </h2>
            <p className="mt-4 max-w-xl mx-auto text-sm leading-7 text-[#4a566a]">
              Select a service above to view the course, or sign in to your
              professional portal to track progress and earn certificates.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
              <Link
                href="/portal/professional/dashboard"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[var(--brand)] bg-[#16243d] px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20"
              >
                Enter Professional Portal <ArrowRight size={13} aria-hidden="true" />
              </Link>
              <Link
                href="/courses"
                className="inline-flex items-center justify-center gap-2 rounded-xl border-2 px-7 py-4 text-[11px] font-black uppercase tracking-[.12em] transition-all border-[#16243d] text-[#16243d] hover:bg-[#16243d]/5 hover:text-[#8b5e14]"
              >
                Browse All Courses
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}