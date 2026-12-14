/* Profound IQ Academy — shared pathway page.
 * Renders one pathway (Junior / Senior / Professional) with its audience,
 * description, learning areas, featured real courses and enter-portal CTA.
 */
import { Link } from "wouter";
import { ArrowRight } from "lucide-react";
import { PublicPageShell } from "@/components/PublicPageShell";
import { PathwayCard } from "@/components/academy/PathwayCard";
import { courseCatalog } from "@shared/courseCatalog";
import { ACADEMY_PATHWAYS, getAcademyPathway } from "@/lib/academyPathways";
import { Button } from "@/components/ui/button";

type PathwayPageProps = {
  id: string;
};

export function AcademyPathwayPage({ id }: PathwayPageProps) {
  const pathway = getAcademyPathway(id as "junior" | "senior" | "professional");

  if (!pathway) {
    return (
      <PublicPageShell
        eyebrow="Academy"
        title="Pathway not found"
        intro="The Academy pathway you requested does not exist."
        hideHero
      >
        <p className="mt-6 text-sm text-[#4a566a]">
          Return to the <Link href="/academy">Academy overview</Link>.
        </p>
      </PublicPageShell>
    );
  }

  return (
    <PublicPageShell
      eyebrow={`Profound IQ Academy · ${pathway.name}`}
      title={pathway.tagline}
      intro={pathway.description}
      hideHero
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "Academy", href: "/academy" },
        { label: pathway.name },
      ]}
      cta={{ label: pathway.portalLabel, href: pathway.portalHref }}
    >
      <section className="py-16 sm:py-20 border-b border-[#16243d]/10">
        <div className="container px-4 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Who this is for
              </p>
              <p className="mt-2 text-sm font-bold text-[#16243d] leading-7">
                {pathway.audience}
              </p>
              {pathway.safeguardingNote && (
                <div className="mt-6 rounded-xl border border-[#16243d]/20 bg-[#fffaf0] p-5">
                  <p className="text-[11px] font-black uppercase tracking-[.10em] text-[#5d4613]">
                    Safeguarding
                  </p>
                  <p className="mt-2 text-sm leading-7 text-[#4a566a]">
                    {pathway.safeguardingNote}
                  </p>
                </div>
              )}
            </div>
            <aside className="hidden lg:block">
              <PathwayCard pathway={pathway} />
            </aside>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container px-4 sm:px-6">
          <h3 className="font-serif text-3xl font-bold tracking-tight text-[#16243d] mb-8">
            Learning areas
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {pathway.learningAreas.map(area => (
              <div
                key={area}
                className="rounded-2xl border border-[#16243d]/15 bg-white p-5 sm:p-6 shadow-sm"
              >
                <span className="text-[11px] font-black uppercase tracking-[.08em] text-[#16243d]">
                  {area}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20 border-y border-[#16243d]/10">
        <div className="container px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <p className="text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
                Featured courses
              </p>
              <h3 className="mt-2 font-serif text-3xl font-bold tracking-tight text-[#16243d]">
                Start with these courses
              </h3>
            </div>
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.10em] text-[var(--brand)] transition-colors hover:text-[#8b5e14]"
            >
              Browse all courses <ArrowRight size={12} aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pathway.featuredCourseSlugs.map(slug => {
              const course = courseCatalog.find((c: any) => c.slug === slug);
              if (!course) return null;
              return (
                <article
                  key={slug}
                  className="rounded-3xl border border-[#16243d]/15 bg-white p-6 sm:p-8 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                      {course.category}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/20 bg-[#fffaf0] px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]">
                      {course.skillLevel}
                    </span>
                  </div>
                  <h4 className="font-serif text-xl font-bold tracking-tight text-[#16243d] sm:text-lg leading-7">
                    {course.title}
                  </h4>
                  <p className="mt-3 text-sm leading-7 text-[#4a566a]">
                    {course.strapline}
                  </p>
                  <p className="mt-4 text-[11px] font-bold text-[#16243d] leading-6">
                    KES {course.priceKes.toLocaleString()}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>
    </PublicPageShell>
  );
}

export default AcademyPathwayPage;

