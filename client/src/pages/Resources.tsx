/* Profound IQ Consulting — Executive Observatory Resources page: editorial discovery without fabricated publications, authors, or performance claims. */
import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  BookOpen,
  Download,
  FileSearch,
  Lock,
  Mic2,
  ScrollText,
  Search,
  X,
} from "lucide-react";
import { Link } from "wouter";
import { PublicPageShell } from "@/components/PublicPageShell";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SocialSharing } from "@/components/SocialSharing";
import PaystackInlineModal from "@/components/PaystackInlineModal";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { cn } from "@/lib/utils";

type ResourceItem = {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  currency: string;
  fileUrl?: string | null;
  sortOrder: number;
};

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8b5e14] focus-visible:ring-offset-2 focus-visible:ring-offset-white";
const ALL_CATEGORIES = "All categories";
type ResourceSort = "curated" | "title" | "price-asc" | "price-desc";

const resourceTypes = [
  {
    title: "Guides",
    body: "Practical frameworks for thinking through learning, leadership, school improvement, and professional growth.",
    icon: BookOpen,
    href: "/courses",
  },
  {
    title: "Research and surveys",
    body: "Structured ways to listen, gather evidence, and turn important questions into informed decisions.",
    icon: FileSearch,
    href: "/services",
  },
  {
    title: "Webinars and conversations",
    body: "A future home for focused conversations about education, leadership, curriculum, and the changing world of work.",
    icon: Mic2,
    href: "/contact",
  },
  {
    title: "Educational insights",
    body: "Short, useful observations that connect evidence and practice without adding unnecessary jargon.",
    icon: ScrollText,
    href: "/blog",
  },
];

export default function Resources() {
  const { user, isAuthenticated } = useAuth();
  const resources = trpc.resources.listPublished.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: true,
  });
  const [paymentResource, setPaymentResource] = useState<{
    id: number;
    title: string;
    price: number;
    currency: string;
    reference?: string;
    accessCode?: string;
  } | null>(null);
  const initializePayment = trpc.resources.initializePayment.useMutation({
    onSuccess: data => {
      setPaymentResource(prev =>
        prev
          ? { ...prev, reference: data.reference, accessCode: data.accessCode }
          : prev
      );
    },
    onError: error => toast.error(error.message),
  });
  const verifyPayment = trpc.resources.verifyPayment.useMutation({
    onSuccess: data => {
      if (data.paid && data.downloadUrl) {
        window.open(data.downloadUrl, "_blank");
        toast.success("Payment verified. Download started.");
      }
      setPaymentResource(null);
    },
    onError: error => toast.error(error.message),
  });
  const [purchasedIds, setPurchasedIds] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>(ALL_CATEGORIES);
  const [sort, setSort] = useState<ResourceSort>("curated");

  const allResources = useMemo<ResourceItem[]>(
    () =>
      [...(resources.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder),
    [resources.data]
  );
  const categories = useMemo(
    () => [
      ALL_CATEGORIES,
      ...Array.from(new Set(allResources.map(resource => resource.category))),
    ],
    [allResources]
  );
  const filteredResources = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const filtered = allResources.filter(resource => {
      const matchesCategory =
        category === ALL_CATEGORIES || resource.category === category;
      const searchable =
        `${resource.title} ${resource.description} ${resource.category}`.toLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
    switch (sort) {
      case "title":
        return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
      case "price-asc":
        return [...filtered].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...filtered].sort((a, b) => b.price - a.price);
      default:
        return filtered;
    }
  }, [allResources, category, query, sort]);
  const clearFilters = () => {
    setQuery("");
    setCategory(ALL_CATEGORIES);
    setSort("curated");
  };

  const handlePurchase = async (resource: {
    id: number;
    title: string;
    price: number;
    currency: string;
  }) => {
    if (!isAuthenticated) {
      window.location.href = `/auth?mode=login&returnTo=${encodeURIComponent("/resources")}`;
      return;
    }
    setPaymentResource(resource);
    initializePayment.mutate({ resourceId: resource.id });
  };

  const handlePaymentSuccess = (reference: string) => {
    if (!paymentResource) return;
    verifyPayment.mutate({ reference });
  };

  return (
    <PublicPageShell
      eyebrow="04 / Resources"
      title={
        <>
          Useful thinking for the{" "}
          <em className="font-normal text-[#8b6914]">next decision.</em>
        </>
      }
      intro="Explore the ideas, learning pathways, and practical tools that help people and institutions move from reflection to purposeful action."
      breadcrumbs={[{ label: "Resources" }]}
      cta={{ label: "Explore professional courses", href: "/courses" }}
    >
      <section className="bg-[#f7f3e8] py-24 lg:py-32">
        <ScrollReveal>
          <div className="container grid gap-16 lg:grid-cols-[.65fr_1.35fr] lg:gap-20">
            <div>
              <p className="eyebrow text-[#7d5e1e]">A growing library</p>
              <h2 className="display mt-5 text-5xl leading-[.98] tracking-[-.045em] sm:text-6xl">
                Make room for better questions.
              </h2>
            </div>
            <div className="space-y-7 text-base leading-8 text-[#4a566a]">
              <p>
                Resources are most useful when they help someone do something:
                frame a challenge, understand a learner, guide a conversation,
                or choose a next step.
              </p>
              <p>
                This library is being developed around the same principles as
                our consulting and courses: clear language, applied insight, and
                a respect for the complexity of real contexts.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {resources.isLoading ? (
        <section className="bg-white py-24 lg:py-32">
          <div className="container">
            <div className="mb-12">
              <p className="eyebrow text-[#7d5e1e]">Resource library</p>
              <h2 className="display mt-5 text-4xl leading-[.98] tracking-[-.045em] sm:text-5xl">
                Curated materials
              </h2>
            </div>
            <span className="sr-only" role="status">
              Loading resources…
            </span>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-48 animate-pulse rounded-xl border border-[#16243d]/10 bg-[#f7f3e8]"
                />
              ))}
            </div>
          </div>
        </section>
      ) : (resources.data ?? []).length > 0 ? (
        <section className="bg-white py-24 lg:py-32">
          <div className="container">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="eyebrow text-[#7d5e1e]">Resource library</p>
                <h2 className="display mt-5 text-4xl leading-[.98] tracking-[-.045em] sm:text-5xl">
                  Curated materials
                </h2>
              </div>
              <p className="text-sm text-[#657084]" role="status">
                {filteredResources.length} of {allResources.length} resources
                shown
              </p>
            </div>

            <div className="mb-10 grid gap-4 border border-[#16243d]/10 bg-[#f7f3e8] p-5 sm:p-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="grid gap-4">
                <div>
                  <label
                    htmlFor="resource-search"
                    className="text-[11px] font-black uppercase tracking-[.14em] text-[#7d5e1e]"
                  >
                    Search resources
                  </label>
                  <div className="mt-2 flex min-h-12 items-center gap-2 border border-[#16243d]/20 bg-white px-4 transition-colors focus-within:border-[#8b5e14]">
                    <Search
                      size={17}
                      className="shrink-0 text-[#8b5e14]"
                      aria-hidden="true"
                    />
                    <input
                      id="resource-search"
                      type="search"
                      value={query}
                      onChange={event => setQuery(event.target.value)}
                      placeholder="Search by title, topic, or keyword"
                      className="min-h-12 w-full bg-transparent text-base outline-none placeholder:text-[#7a8496]"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery("")}
                        aria-label="Clear search"
                        className={cn(
                          "grid h-11 w-11 shrink-0 place-items-center text-[#657084] transition-colors hover:text-[#16243d]",
                          focusRing
                        )}
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
                <div
                  role="group"
                  aria-label="Filter resources by category"
                  className="flex flex-wrap gap-2"
                >
                  {categories.map(item => {
                    const active = category === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setCategory(item)}
                        className={cn(
                          "inline-flex min-h-11 items-center border px-4 text-[11px] font-black uppercase tracking-[.12em] transition-colors",
                          active
                            ? "border-[#16243d] bg-[#16243d] text-[#f7f3e8]"
                            : "border-[#16243d]/25 bg-white text-[#16243d] hover:border-[#c9a34e]",
                          focusRing
                        )}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div>
                <label
                  htmlFor="resource-sort"
                  className="text-[11px] font-black uppercase tracking-[.14em] text-[#7d5e1e]"
                >
                  Sort by
                </label>
                <select
                  id="resource-sort"
                  value={sort}
                  onChange={event => setSort(event.target.value as ResourceSort)}
                  className="mt-2 min-h-12 w-full border border-[#16243d]/20 bg-white px-4 text-sm font-semibold text-[#16243d] outline-none transition-colors focus:border-[#8b5e14] lg:w-56"
                >
                  <option value="curated">Curated order</option>
                  <option value="title">Title A–Z</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredResources.length === 0 ? (
                <div
                  className="border border-dashed border-[#16243d]/25 bg-[#f7f3e8] p-8 text-center md:col-span-2 lg:col-span-3"
                  role="status"
                >
                  <p className="text-lg font-semibold text-[#16243d]">
                    No resources match those filters.
                  </p>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#657084]">
                    Try another keyword or category, or browse the full
                    library again.
                  </p>
                  <button
                    type="button"
                    onClick={clearFilters}
                    className={cn(
                      "mt-6 inline-flex min-h-12 items-center justify-center gap-2 bg-[#16243d] px-6 text-[11px] font-black uppercase tracking-[.12em] text-white transition-colors hover:bg-[#22365a]",
                      focusRing
                    )}
                  >
                    Clear search and filters
                  </button>
                </div>
              ) : (
                filteredResources.map((resource, index) => (
                    <ScrollReveal key={resource.id} delay={index * 70}>
                      <article className="group flex h-full flex-col border border-[#16243d]/10 bg-[#f7f3e8] p-8 transition-all duration-200 hover:border-[#c9a34e] hover:bg-white hover:shadow-lg">
                        <div className="flex items-start justify-between gap-4">
                          <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-[#16243d] text-[#c9a34e]">
                            <BookOpen size={22} aria-hidden="true" />
                          </div>
                          <span className="text-[11px] font-black tracking-[.16em] text-[#7d5e1e]">
                            {resource.category}
                          </span>
                        </div>
                        <h3 className="mt-6 text-xl font-semibold leading-tight">
                          {resource.title}
                        </h3>
                        <p className="mt-3 text-sm leading-7 text-[#657084]">
                          {resource.description}
                        </p>
                        {resource.fileUrl ? (
                          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                            {(resource.price ?? 0) > 0 ? (
                              <>
                                <span className="inline-flex items-center bg-[#16243d] px-3 py-2 text-[11px] font-black uppercase tracking-[.12em] text-[#f0d48a]">
                                  {resource.currency ?? "KES"}{" "}
                                  {(resource.price ?? 0).toLocaleString()}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePurchase({
                                      id: resource.id,
                                      title: resource.title,
                                      price: resource.price ?? 0,
                                      currency: resource.currency ?? "KES",
                                    })
                                  }
                                  aria-label={`Purchase ${resource.title} for ${resource.currency ?? "KES"} ${(resource.price ?? 0).toLocaleString()}`}
                                  className={cn(
                                    "inline-flex min-h-12 items-center gap-2 bg-[#16243d] px-5 text-[11px] font-black uppercase tracking-[.12em] text-white transition-colors hover:bg-[#22365a]",
                                    focusRing
                                  )}
                                >
                                  <Lock size={14} aria-hidden="true" />
                                  Purchase
                                </button>
                              </>
                            ) : (
                              <>
                                <span className="inline-flex items-center border border-[#2d6a4f]/35 bg-[#eef5ea] px-3 py-2 text-[11px] font-black uppercase tracking-[.12em] text-[#29452c]">
                                  Free download
                                </span>
                                <a
                                  href={resource.fileUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label={`Download ${resource.title} (free, opens in a new tab)`}
                                  className={cn(
                                    "inline-flex min-h-12 items-center gap-2 bg-[#16243d] px-5 text-[11px] font-black uppercase tracking-[.12em] text-white transition-colors hover:bg-[#22365a]",
                                    focusRing
                                  )}
                                >
                                  <Download size={14} aria-hidden="true" />
                                  Download
                                </a>
                              </>
                            )}
                          </div>
                        ) : (
                          <div className="mt-auto pt-6">
                            <Link
                              href="/contact"
                              aria-label={`Ask about ${resource.title}`}
                              className={cn(
                                "inline-flex min-h-12 items-center gap-2 border border-[#16243d]/25 bg-white/70 px-5 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition-colors hover:border-[#c9a34e] hover:text-[#8b5e14]",
                                focusRing
                              )}
                            >
                              Ask about this resource
                              <ArrowUpRight size={14} aria-hidden="true" />
                            </Link>
                          </div>
                        )}
                        <SocialSharing
                          url={`${window.location.origin}/resources`}
                          title={resource.title}
                          text={resource.description}
                          className="mt-4"
                        />
                      </article>
                    </ScrollReveal>
                  ))
              )}
            </div>
          </div>
        </section>
      ) : (
        <section className="bg-white py-24 lg:py-32">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <p className="eyebrow text-[#7d5e1e]">Resource library</p>
              <h2 className="display mt-5 text-4xl leading-[.98] tracking-[-.045em] sm:text-5xl">
                Curated materials
              </h2>
              <p className="mt-6 text-base leading-7 text-[#657084]">
                {resources.isError
                  ? "We could not load the resource library right now. Please try again, or explore our professional courses in the meantime."
                  : "The resource library is being developed. In the meantime, explore our professional courses or suggest a topic for the team."}
              </p>
              {resources.isError ? (
                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => resources.refetch()}
                    className={cn(
                      "inline-flex min-h-12 items-center gap-2 bg-[#16243d] px-6 text-[11px] font-black uppercase tracking-[.12em] text-white transition-colors hover:bg-[#22365a]",
                      focusRing
                    )}
                  >
                    Try loading again
                  </button>
                </div>
              ) : (
                <div className="mt-8 flex flex-wrap justify-center gap-4">
                  <Link
                    href="/courses"
                    className={cn(
                      "inline-flex min-h-12 items-center gap-2 bg-[#16243d] px-6 text-[11px] font-black uppercase tracking-[.12em] text-white transition-colors hover:bg-[#22365a]",
                      focusRing
                    )}
                  >
                    Explore courses <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                  <Link
                    href="/contact"
                    className={cn(
                      "inline-flex min-h-12 items-center gap-2 border border-[#16243d]/25 px-6 text-[11px] font-black uppercase tracking-[.12em] text-[#16243d] transition-colors hover:border-[#c9a34e] hover:text-[#8b5e14]",
                      focusRing
                    )}
                  >
                    Suggest a topic <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      <section className="bg-[#fffaf0] py-24 lg:py-32">
        <div className="container">
          <div className="max-w-3xl">
            <p className="eyebrow text-[#7d5e1e]">Explore by pathway</p>
            <h2 className="display mt-5 text-4xl leading-[.98] tracking-[-.045em] sm:text-5xl">
              Not sure where to start?
            </h2>
            <p className="mt-5 text-base leading-8 text-[#4a566a]">
              Begin with the kind of support you need — a course, structured
              evidence, a conversation, or a short insight — and we will take
              it from there.
            </p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {resourceTypes.map(({ title, body, icon: Icon, href }, index) => (
              <ScrollReveal key={title} delay={index * 70}>
                <article className="public-card-link group border border-[#16243d]/10 bg-white/60 p-8 transition-all duration-200 hover:border-[#c9a34e] hover:bg-white hover:shadow-lg sm:p-9">
                  <div className="flex items-start justify-between gap-4">
                    <div className="inline-flex h-14 w-14 items-center justify-center rounded-sm bg-[#16243d] text-[#c9a34e]">
                      <Icon size={24} aria-hidden="true" />
                    </div>
                    <span className="text-[11px] font-black tracking-[.16em] text-[#7d5e1e]">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-9 text-xl font-semibold leading-tight">
                    {title}
                  </h3>
                  <p className="mt-5 max-w-lg text-sm leading-7 text-[#657084]">
                    {body}
                  </p>
                  <Link
                    href={title === "Educational insights" ? "/blog" : href}
                    aria-label={`Explore pathway: ${title}`}
                    className={cn(
                      "mt-8 inline-flex min-h-11 items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#16243d] transition-colors group-hover:text-[#7d5e1e]",
                      focusRing
                    )}
                  >
                    Explore this pathway <ArrowUpRight size={14} aria-hidden="true" />
                  </Link>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
      <section className="bg-[#172844] py-24 text-[#f7f3e8] lg:py-32">
        <ScrollReveal>
          <div className="container grid gap-16 lg:grid-cols-[.6fr_1.4fr] lg:gap-20 lg:items-start">
            <div>
              <p className="eyebrow text-[#8b6914]">For now</p>
              <h2 className="display mt-5 text-5xl leading-[.98] tracking-[-.045em] sm:text-6xl">
                Start with a guided experience.
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <Link
                href="/assessment"
                className="group border border-[#c9a34e]/40 bg-[#1b3152]/60 p-8 transition-all hover:border-[#c9a34e] hover:bg-[#254263]"
              >
                <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b6914]">
                  Personal insight
                </p>
                <h3 className="mt-6 text-lg font-semibold leading-tight">
                  Take the Self Assessment
                </h3>
                <span className="mt-8 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#8b6914] group-hover:text-[#f7f3e8]">
                  Begin <ArrowUpRight size={14} />
                </span>
              </Link>
              <Link
                href="/contact"
                className="group border border-white/20 bg-[#1b3152]/40 p-8 transition-all hover:border-[#c9a34e] hover:bg-[#254263]"
              >
                <p className="text-[11px] font-black uppercase tracking-[.14em] text-[#8b6914]">
                  Organizational insight
                </p>
                <h3 className="mt-6 text-lg font-semibold leading-tight">
                  Talk to a consultant
                </h3>
                <span className="mt-8 inline-flex items-center gap-2 text-[11px] font-black uppercase tracking-[.14em] text-[#8b6914] group-hover:text-[#f7f3e8]">
                  Start a conversation <ArrowUpRight size={14} />
                </span>
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
      {paymentResource && (
        <PaystackInlineModal
          open={!!paymentResource.reference}
          product={{
            accessCode: paymentResource.accessCode ?? "",
            reference: paymentResource.reference || "",
            amountKes: paymentResource.price,
            productName: paymentResource.title,
            productType: "resource",
            resourceId: paymentResource.id,
          }}
          customerEmail={user?.email || ""}
          onClose={() => setPaymentResource(null)}
          onSuccess={handlePaymentSuccess}
          onError={(message: string) => {
            toast.error(message);
            setPaymentResource(null);
          }}
        />
      )}
    </PublicPageShell>
  );
}

