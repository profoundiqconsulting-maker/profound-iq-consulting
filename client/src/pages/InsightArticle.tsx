/* Profound IQ Consulting — server-backed editorial detail page with honest draft/published status. */
import { ArrowLeft, ArrowUpRight, Clock3, FileText, UserRound } from "lucide-react";
import { Link, useRoute } from "wouter";
import { PublicPageShell } from "@/components/PublicPageShell";
import { ScrollReveal, ScrollRevealGroup } from "@/components/ScrollReveal";
import { SocialSharing, type SocialPlatform } from "@/components/SocialSharing";
import { trpc } from "@/lib/trpc";
import { insightArticles } from "@shared/insightsArticles";

export default function InsightArticle() {
  const [, params] = useRoute("/blog/:slug");
  const slug = params?.slug ?? "";
  const articleQuery = trpc.insights.article.useQuery(
    { slug },
    { enabled: Boolean(slug) }
  );
  const article = articleQuery.data;

  if (articleQuery.isLoading)
    return (
      <PublicPageShell
        eyebrow="05 / Insights"
        title="Loading the insight."
        intro="Preparing the editorial view."
        breadcrumbs={[
          { label: "Resources", href: "/resources" },
          { label: "Insights", href: "/blog" },
          { label: "Loading" },
        ]}
        cta={{ label: "Return to Insights", href: "/blog" }}
      >
        <section className="bg-[#f7f3e8] py-20">
          <div className="container text-sm text-[#657084]">
            Loading the approved editorial record…
          </div>
        </section>
      </PublicPageShell>
    );

  if (!article || articleQuery.isError)
    return (
      <PublicPageShell
        eyebrow="05 / Insights"
        title="This insight is still taking shape."
        intro="The article you requested is not available in the current editorial preview."
        breadcrumbs={[
          { label: "Resources", href: "/resources" },
          { label: "Insights", href: "/blog" },
          { label: "Not found" },
        ]}
        cta={{ label: "Return to Insights", href: "/blog" }}
      >
        <section className="bg-[#f7f3e8] py-20">
          <div className="container">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 text-sm font-bold text-[var(--brand)] underline underline-offset-4"
            >
              <ArrowLeft size={16} /> Back to Insights
            </Link>
          </div>
        </section>
      </PublicPageShell>
    );

  const relatedArticles = insightArticles
    .filter(candidate => candidate.slug !== article.slug)
    .sort(
      (a, b) =>
        Number(b.category === article.category) -
        Number(a.category === article.category)
    )
    .slice(0, 3);

  return (
    <PublicPageShell
      eyebrow={`${article.index} / ${article.category}`}
      title={<>{article.title}</>}
      intro={article.excerpt}
      breadcrumbs={[
        { label: "Resources", href: "/resources" },
        { label: "Insights", href: "/blog" },
        { label: article.title },
      ]}
      cta={{ label: "Discuss this topic", href: "/contact" }}
    >
      <section className="bg-[#f7f3e8] py-12 lg:py-16">
        <div className="container">
          <ScrollReveal>
            <div className="flex flex-wrap items-center gap-5 text-[11px] font-black uppercase tracking-[.14em] text-[#657084]">
              <span className="inline-flex items-center gap-2 text-[var(--brand)]">
                <FileText size={15} /> {article.status}
              </span>
              <span className="inline-flex items-center gap-2">
                <UserRound size={15} aria-hidden="true" /> Profound IQ
                Editorial
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock3 size={15} aria-hidden="true" /> {article.readTime}
              </span>
              <Link
                href="/blog"
                className="ml-auto inline-flex items-center gap-2 text-[var(--brand)] underline underline-offset-4 transition-colors hover:text-[var(--brand)]"
              >
                <ArrowLeft size={15} /> All Insights
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
      {article.socialImageUrl && (
        <section className="bg-[#fffaf0] pt-14 lg:pt-20">
          <div className="container max-w-4xl">
            <img
              src={article.socialImageUrl}
              alt=""
              className="aspect-[1.91/1] w-full object-cover"
              width={1200}
              height={628}
            />
          </div>
        </section>
      )}
      <section className="bg-[#fffaf0] py-20 lg:py-32">
        <div className="container grid gap-16 lg:grid-cols-[.6fr_1.4fr] lg:gap-20">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <ScrollReveal>
              <div className="border-l-2 border-[var(--brand)] bg-[var(--bg-elevated)] p-7">
                <p className="eyebrow text-[var(--brand)]">A question to carry</p>
                <p className="mt-5 text-lg font-semibold leading-8 text-[#16243d]">
                  {article.accent}
                </p>
                <p className="mt-6 text-sm leading-7 text-[#657084]">
                  {article.status === "Published"
                    ? "An approved Profound IQ editorial insight."
                    : "Draft content for layout review. Publication status will be updated after editorial approval."}
                </p>
              </div>
            </ScrollReveal>
          </aside>
          <article className="max-w-3xl">
            <ScrollRevealGroup className="space-y-16">
              {article.sections.map((section, index) => (
                <section
                  key={section.heading}
                  className="border-b border-[#16243d]/10 pb-12 last:border-0"
                >
                  <p className="eyebrow text-[var(--brand)]">
                    {String(index + 1).padStart(2, "0")}
                  </p>
                  <h2 className="display mt-6 text-4xl leading-tight text-[#16243d] sm:text-5xl">
                    {section.heading}
                  </h2>
                  <div className="mt-7 space-y-6 text-base leading-8 text-[#4a566a]">
                    {section.paragraphs.map(paragraph => (
                      <p key={paragraph}>{paragraph}</p>
                    ))}
                  </div>
                </section>
              ))}
            </ScrollRevealGroup>
            <div className="mt-14 flex flex-wrap gap-4 border-t border-[#16243d]/10 pt-9">
              <SocialSharing
                url={window.location.href}
                title={article.title}
                text={article.excerpt}
                className="bg-transparent border-transparent shadow-none"
              />
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#16243d] px-6 text-[11px] font-black uppercase tracking-[.14em] text-[#f7f3e8] transition-all hover:shadow-lg"
              >
                Discuss this topic <ArrowUpRight size={15} />
              </Link>
              <Link
                href="/courses"
                className="inline-flex min-h-12 items-center justify-center gap-3 border border-[#16243d]/20 px-6 text-[11px] font-black uppercase tracking-[.14em] text-[#16243d] transition-all hover:border-[var(--brand)] hover:text-[var(--brand)]"
              >
                Explore courses <ArrowUpRight size={15} />
              </Link>
            </div>
          </article>
        </div>
      </section>
      {relatedArticles.length > 0 && (
        <section
          className="bg-[#f7f3e8] py-20 lg:py-24"
          aria-labelledby="related-insights-heading"
        >
          <div className="container">
            <p className="eyebrow text-[var(--brand)]">Keep exploring</p>
            <h2
              id="related-insights-heading"
              className="display mt-4 max-w-2xl text-4xl leading-tight text-[#16243d] sm:text-5xl"
            >
              Related Insights
            </h2>
            <ScrollRevealGroup className="mt-10 grid gap-5 md:grid-cols-3">
              {relatedArticles.map(related => (
                <Link
                  key={related.slug}
                  href={`/blog/${related.slug}`}
                  aria-label={`Read related insight: ${related.title}`}
                  className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f7f3e8]"
                >
                  <article className="flex h-full flex-col border border-[#16243d]/15 bg-white/70 p-7 transition-all hover:border-[var(--brand)] hover:shadow-lg">
                    <p className="text-[11px] font-black uppercase tracking-[.14em] text-[var(--brand)]">
                      {related.category}
                    </p>
                    <h3 className="mt-4 text-xl font-semibold leading-tight text-[var(--fg)]">
                      {related.title}
                    </h3>
                    <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">
                      {related.excerpt}
                    </p>
                    <div className="mt-6 flex items-center justify-between border-t border-[#16243d]/10 pt-4 text-[11px] font-black uppercase tracking-[.13em] text-muted-foreground">
                      <span>Profound IQ Editorial</span>
                      <span className="inline-flex items-center gap-2">
                        <Clock3 size={14} aria-hidden="true" />{" "}
                        {related.readTime}
                      </span>
                    </div>
                  </article>
                </Link>
              ))}
            </ScrollRevealGroup>
          </div>
        </section>
      )}
    </PublicPageShell>
  );
}

