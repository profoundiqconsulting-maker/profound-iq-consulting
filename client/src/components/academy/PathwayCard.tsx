/* Profound IQ Academy — reusable pathway card.
 * Renders one Academy pathway with its audience, description, featured
 * real courses (metadata read from the catalog) and an enter-portal CTA.
 */
import { Link } from "wouter";
import {
  ArrowRight,
  BriefcaseBusiness,
  Compass,
  GraduationCap,
  Lock,
} from "lucide-react";
import { courseCatalog, type CourseDefinition } from "@shared/courseCatalog";
import { courseCoverFor } from "@shared/courseCovers";
import type { AcademyPathway } from "@/lib/academyPathways";

type PathwayCardProps = {
  pathway: AcademyPathway;
};

const ICONS: Record<AcademyPathway["icon"], React.ComponentType<any>> = {
  GraduationCap,
  Compass,
  BriefcaseBusiness,
};

export function PathwayCard({ pathway }: PathwayCardProps) {
  const Icon = ICONS[pathway.icon];
  const featured = pathway.featuredCourseSlugs
    .map(slug => courseCatalog.find(item => item.slug === slug))
    .filter((c): c is CourseDefinition => Boolean(c));

  return (
    <article
      className="overflow-hidden rounded-3xl border border-[#16243d]/15 bg-white shadow-sm transition-all hover:shadow-md"
    >
      <div className="relative h-48 overflow-hidden border-b border-[#16243d]/10 bg-[#f7f3e8]">
        {featured.length > 0 ? (
          <img
            src={courseCoverFor({
              slug: featured[0].slug,
              category: featured[0].category,
            }).src}
            alt={featured[0].title}
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <div className="h-full w-full flex items-center justify-center bg-[#ead9ae]/40">
            <Icon size={32} className="text-[var(--brand)]" aria-hidden="true" />
          </div>
        )}
      </div>

      <div className="px-6 sm:px-8 pb-8">
        <div className="flex items-center justify-between p-6 sm:p-0">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ead9ae]/40 text-[var(--brand)]">
            <Icon size={18} aria-hidden="true" />
          </div>
          <span
            className="inline-flex items-center gap-1 rounded-full border border-[var(--brand)]/20 bg-[#fffaf0] px-3 py-1 text-[11px] font-black uppercase tracking-[.08em] text-[var(--brand)]"
          >
            Academy pathway
          </span>
        </div>

        <div className="flex items-center gap-2 mb-3">
          <span
            className="inline-flex items-center gap-1 rounded-full bg-[#16243d]/5 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[#16243d]"
          >
            {pathway.audience}
          </span>
          {pathway.safeguardingNote && (
            <span
              className="inline-flex items-center gap-1 rounded-full border border-[#16243d]/20 bg-[#16243d]/5 px-2.5 py-0.5 text-[11px] font-black uppercase tracking-[.08em] text-[#16243d]"
            >
              <Lock size={10} aria-hidden="true" />
              Guardian consent
            </span>
          )}
        </div>
        <h3 className="font-serif text-2xl font-bold tracking-tight text-[#16243d] sm:text-3xl">
          {pathway.name}
        </h3>
        <p className="mt-2 text-sm font-black uppercase tracking-[.12em] text-[var(--brand)]">
          {pathway.tagline}
        </p>
        <p className="mt-4 max-w-sm text-sm leading-7 text-[#4a566a] sm:max-w-none">
          {pathway.description}
        </p>

        <h4 className="mt-6 mb-3 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
          Featured learning areas
        </h4>
        <div className="flex flex-wrap gap-2 mb-5">
          {pathway.learningAreas.slice(0, 6).map(area => (
            <span
              key={area}
              className="rounded-full border border-[#16243d]/15 bg-[#f7f3e8]/40 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[.08em] text-[#16243d]"
            >
              {area}
            </span>
          ))}
        </div>

        {featured.length > 0 && (
          <>
            <h4 className="mt-6 mb-3 text-[11px] font-black uppercase tracking-[.12em] text-[#5d4613]">
              Featured courses
            </h4>
            <ul className="space-y-2 mb-6">
              {featured.map(course => {
                const illustration = courseCoverFor({
                  slug: course.slug,
                  category: course.category,
                });
                return (
                  <li
                    key={course.slug}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border border-[#16243d]/10 bg-[#fffaf0]/50"
                  >
                    <div className="relative h-8 w-8 shrink-0 rounded-lg overflow-hidden border border-[#16243d]/10 bg-[#f7f3e8]">
                      <img
                        src={illustration.src}
                        alt={illustration.alt}
                        className="h-full w-full object-cover"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#16243d] leading-6">
                        {course.title}
                      </p>
                      <p className="text-[11px] font-bold tracking-widest text-[#4a566a] uppercase">
                        {course.strapline}
                      </p>
                    </div>
                    <span className="text-[11px] font-black text-[var(--brand)]">
                      KES {course.priceKes.toLocaleString()}
                    </span>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <Link
          href={pathway.portalHref}
          className="inline-flex items-center gap-2 rounded-xl border border-[var(--brand)] bg-[#16243d] px-5 py-3.5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-all hover:bg-[#243c60] hover:shadow-lg hover:shadow-[var(--brand)]/20"
        >
          {pathway.portalLabel} <ArrowRight size={13} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

