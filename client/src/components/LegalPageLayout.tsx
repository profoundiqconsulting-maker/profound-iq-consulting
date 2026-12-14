/* Profound IQ Consulting — shared layout for legal and trust pages (Privacy, Terms, Cookies,
   Accessibility). Design goals: predictable structure, a navigable contents list, short
   plain-language summaries before detail, generous line length and type size, and correct
   landmark/heading/focus behaviour on every page. */
import type { ReactNode } from "react";
import { ChevronDown, Mail, MessageCircle, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { SiteNavigation } from "@/components/SiteNavigation";
import { cn } from "@/lib/utils";

export type LegalBlock =
  | { type: "paragraph"; text: ReactNode }
  | { type: "list"; items: ReactNode[] }
  | {
      type: "table";
      caption: string;
      headers: string[];
      rows: ReactNode[][];
    };

export type LegalSection = {
  id: string;
  title: string;
  /** Plain-language one-sentence takeaway shown before the detail. */
  summary?: ReactNode;
  blocks: LegalBlock[];
};

export const legalLinkClass =
  "font-semibold text-[#8b5e14] underline decoration-[#c9a34e] decoration-2 underline-offset-4 transition-colors hover:text-[#16243d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5e14] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3e8]";

const focusRingClass =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5e14] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3e8]";

const POLICY_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Cookie Policy", href: "/cookies" },
  { label: "Accessibility Statement", href: "/accessibility" },
] as const;

type LegalPageLayoutProps = {
  /** Current short path, e.g. "/privacy" — excluded from the related-links row. */
  currentPath: string;
  eyebrow: string;
  icon: LucideIcon;
  title: string;
  intro: ReactNode;
  /** Page-level "in short" summary rendered under the introduction. */
  summary: ReactNode;
  lastUpdated: string;
  sections: LegalSection[];
  contactHeading?: string;
  contactIntro: ReactNode;
};

export function LegalPageLayout({
  currentPath,
  eyebrow,
  icon: Icon,
  title,
  intro,
  summary,
  lastUpdated,
  sections,
  contactHeading = "Questions or requests?",
  contactIntro,
}: LegalPageLayoutProps) {
  const toc = [
    ...sections.map(section => ({ id: section.id, title: section.title })),
    { id: "contact", title: contactHeading },
  ] satisfies { id: string; title: string }[];
  const related = POLICY_LINKS.filter(link => link.href !== currentPath);

  return (
    <div className="min-h-screen bg-[#f7f3e8] text-[#16243d]">
      <a href="#legal-content" className="skip-link">
        Skip to policy content
      </a>
      <SiteNavigation variant="public" />

      <main id="legal-content" className="scroll-mt-24">
        <section className="container max-w-6xl py-14 sm:py-20">
          <header className="max-w-3xl">
            <div className="flex items-center gap-3 text-[#7d5e1e]">
              <Icon size={20} aria-hidden="true" />
              <p className="text-[11px] font-black uppercase tracking-[.16em]">
                {eyebrow}
              </p>
            </div>
            <h1 className="display mt-5 text-5xl leading-[.95] sm:text-7xl">
              {title}
            </h1>
            <div className="mt-6 max-w-2xl text-lg leading-8 text-[#3d4a63]">
              {intro}
            </div>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[.14em] text-[#7d5e1e]">
              Last updated: {lastUpdated}
              <span aria-hidden="true"> · </span>
              <span className="sr-only">Applies to </span>
              profoundiqconsulting.com
            </p>
          </header>

          <aside
            aria-label={`In short: ${title}`}
            className="mt-10 border border-[#c9a34e]/60 bg-[#fffaf0] p-6 sm:p-8"
          >
            <p className="text-[11px] font-black uppercase tracking-[.16em] text-[#7d5e1e]">
              In short
            </p>
            <div className="mt-3 max-w-3xl text-[17px] leading-8 text-[#26334d]">
              {summary}
            </div>
          </aside>

          <div className="mt-14 grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
            <aside
              className="top-24 self-start lg:sticky"
              aria-label={`${title} contents`}
            >
              <details className="group border border-[#16243d]/15 bg-[#fffaf0] lg:open">
                <summary
                  className={cn(
                    "flex min-h-12 cursor-pointer list-none items-center justify-between p-4 text-[11px] font-black uppercase tracking-[.14em] text-[#7d5e1e] lg:pointer-events-none",
                    focusRingClass
                  )}
                >
                  <span>On this page</span>
                  <ChevronDown
                    size={16}
                    className="transition-transform group-open:rotate-180 motion-reduce:transition-none lg:hidden"
                    aria-hidden="true"
                  />
                </summary>
                <nav
                  aria-label={`${title} sections`}
                  className="border-t border-[#16243d]/10 p-3 lg:border-t-0 lg:p-4 lg:pt-0"
                >
                  <ol className="space-y-0.5">
                    {toc.map((item, index) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          className={cn(
                            "flex min-h-11 items-center gap-3 rounded-sm px-2 py-2 text-sm leading-5 text-[#3d4a63] transition-colors hover:bg-[#16243d]/5 hover:text-[#16243d]",
                            focusRingClass
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className="font-black text-[#8b5e14]"
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{item.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </details>
            </aside>

            <article className="min-w-0">
              {sections.map((section, index) => (
                <section
                  id={section.id}
                  key={section.id}
                  aria-labelledby={`${section.id}-heading`}
                  className="scroll-mt-32 border-t border-[#16243d]/15 py-10 first:border-t-0 first:pt-0 sm:scroll-mt-36"
                >
                  <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#7d5e1e]">
                    Section {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2
                    id={`${section.id}-heading`}
                    className="mt-2 text-2xl font-semibold sm:text-[28px]"
                  >
                    {section.title}
                  </h2>
                  {section.summary ? (
                    <p className="mt-4 border-l-4 border-[#c9a34e] bg-[#fffaf0] px-5 py-4 text-[15px] leading-7 text-[#26334d]">
                      <span className="sr-only">Summary: </span>
                      {section.summary}
                    </p>
                  ) : null}
                  <div className="mt-5 space-y-5 text-[17px] leading-8 text-[#26334d]">
                    {section.blocks.map((block, blockIndex) => {
                      if (block.type === "paragraph") {
                        return <p key={blockIndex}>{block.text}</p>;
                      }
                      if (block.type === "list") {
                        return (
                          <ul key={blockIndex} className="space-y-3">
                            {block.items.map((item, itemIndex) => (
                              <li key={itemIndex} className="flex gap-3">
                                <span
                                  aria-hidden="true"
                                  className="mt-[13px] h-2 w-2 shrink-0 rotate-45 bg-[#c9a34e]"
                                />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        );
                      }
                      return (
                        <figure
                          key={blockIndex}
                          className="border border-[#16243d]/20 bg-white"
                        >
                          <div className="overflow-x-auto">
                            <table className="w-full border-collapse text-left text-[15px] leading-7">
                              <caption className="border-b border-[#16243d]/15 bg-[#fffaf0] px-4 py-3 text-left font-semibold text-[#16243d]">
                                {block.caption}
                              </caption>
                              <thead>
                                <tr className="bg-[#16243d] text-[#f7f3e8]">
                                  {block.headers.map(header => (
                                    <th
                                      key={header}
                                      scope="col"
                                      className="px-4 py-3 font-semibold"
                                    >
                                      {header}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                {block.rows.map((row, rowIndex) => (
                                  <tr key={rowIndex}>
                                    {row.map((cell, cellIndex) => (
                                      <td
                                        key={cellIndex}
                                        className="border-t border-[#16243d]/10 px-4 py-3 align-top first:border-t-0"
                                      >
                                        {cell}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </figure>
                      );
                    })}
                  </div>
                </section>
              ))}

              <section
                id="contact"
                aria-labelledby="contact-heading"
                className="mt-4 scroll-mt-32 border border-[#c9a34e]/60 bg-[#fffaf0] p-6 sm:scroll-mt-36 sm:p-8"
              >
                <h2 id="contact-heading" className="text-2xl font-semibold">
                  {contactHeading}
                </h2>
                <div className="mt-3 max-w-2xl text-[17px] leading-8 text-[#26334d]">
                  {contactIntro}
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href="mailto:admin@profoundiqconsulting.com"
                    className={cn(
                      "inline-flex min-h-12 items-center gap-2.5 bg-[#16243d] px-5 text-[11px] font-black uppercase tracking-[.12em] text-[#f7f3e8] transition-colors hover:bg-[#22365a]"
                    )}
                  >
                    <Mail size={15} aria-hidden="true" />
                    admin@profoundiqconsulting.com
                  </a>
                  <a
                    href="https://wa.me/254727374055"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex min-h-12 items-center gap-2.5 border border-[#16243d]/30 px-5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition-colors hover:border-[#8b5e14] hover:text-[#8b5e14]",
                      focusRingClass
                    )}
                  >
                    <MessageCircle size={15} aria-hidden="true" />
                    WhatsApp +254 727 374 055
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </div>
              </section>

              {related.length > 0 ? (
                <nav aria-label="Related policies" className="mt-10">
                  <p className="text-[11px] font-black uppercase tracking-[.16em] text-[#7d5e1e]">
                    Related policies
                  </p>
                  <ul className="mt-4 flex flex-wrap gap-2.5">
                    {related.map(link => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          className={cn(
                            "inline-flex min-h-11 items-center border border-[#16243d]/25 bg-[#fffaf0] px-4 text-sm font-semibold text-[#16243d] transition-colors hover:border-[#c9a34e] hover:text-[#8b5e14]",
                            focusRingClass
                          )}
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              ) : null}
            </article>
          </div>
        </section>
      </main>
    </div>
  );
}

