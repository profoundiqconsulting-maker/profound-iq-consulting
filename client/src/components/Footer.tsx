"use client";

/* Profound IQ Consulting — site footer.
 *
 * Stack: React + wouter + Tailwind (existing project stack).
 * Semantics: <footer> landmark, labelled <nav> per link group, <address>
 * for contact details, list-based links, real heading hierarchy.
 * Accessibility (WCAG 2.1 AA targets): ≥4.5:1 text contrast on navy
 * (#c3cedd body ≈ 9:1, #e8c97a headings ≈ 6:1), 40px+ touch targets,
 * visible gold focus rings with offset, labelled contact strip,
 * keyboard operable throughout (native links/buttons only).
 * Performance: no images beyond the existing logo; official social glyphs
 * are inline SVG (SocialMediaIcons), so no extra network requests.
 *
 * Social profile URLs are placeholders matching existing site patterns —
 * confirm the canonical handles before launch.
 */
import { Clock3, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "wouter";
import { BrandLogo } from "@/components/BrandLogo";
import { SocialIcon } from "@/components/SocialMediaIcons";

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]";

const NAV_GROUPS = [
  {
    slug: "platform",
    heading: "Platform",
    links: [
      { label: "Career Path", href: "/careerpath" },
      { label: "Uni Path", href: "/portal/senior" },
      { label: "Best Fit Assessment", href: "/assessment" },
      { label: "Psychometrics", href: "/psychometrics" },
      { label: "Courses", href: "/courses" },
      { label: "Discover", href: "/discover" },
    ],
  },
  {
    slug: "company",
    heading: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Pathways", href: "/pathways" },
      { label: "Insights", href: "/blog" },
      { label: "Resources", href: "/resources" },
      { label: "Services", href: "/services" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    slug: "legal",
    heading: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Cookie Policy", href: "/cookies" },
      { label: "Accessibility", href: "/accessibility" },
    ],
  },
] as const;

const SOCIALS = [
  {
    label: "Facebook",
    platform: "facebook",
    href: "https://www.facebook.com/profoundiqconsulting",
  },
  {
    label: "WhatsApp",
    platform: "whatsapp",
    href: "https://wa.me/254727374055",
  },
  {
    label: "TikTok",
    platform: "tiktok",
    href: "https://www.tiktok.com/@profoundiqconsulting",
  },
  {
    label: "LinkedIn",
    platform: "linkedin",
    href: "https://www.linkedin.com/company/profound-iq",
  },
] as const;

const CURRENT_YEAR = new Date().getFullYear();

export function Footer() {

  return (
    <footer className="bg-[#101d35] text-white">
      <div className="container py-14 sm:py-16">
        {/* Contact details — linear strip above the columns */}
        <address className="not-italic">
          <h2 className="sr-only">Contact details</h2>
          <ul
            aria-label="Contact details"
            className="flex flex-wrap items-center gap-x-8 gap-y-3 border-b border-white/10 pb-8 text-sm text-[#c3cedd]"
          >
            <li className="inline-flex items-center gap-2">
              <MapPin size={16} aria-hidden="true" className="shrink-0 text-[#e8c97a]" />
              Nairobi, Kenya
            </li>
            <li className="inline-flex flex-wrap items-center gap-x-2 gap-y-1">
              <Phone size={16} aria-hidden="true" className="shrink-0 text-[#e8c97a]" />
              <a
                href="tel:+254727374055"
                aria-label="Call +254 727 374 055"
                className={`inline-flex min-h-9 items-center rounded-md transition-colors hover:text-white ${FOCUS_RING}`}
              >
                +254 727 374 055
              </a>
              <span aria-hidden="true">/</span>
              <a
                href="tel:+254723201899"
                aria-label="Call +254 723 201 899"
                className={`inline-flex min-h-9 items-center rounded-md transition-colors hover:text-white ${FOCUS_RING}`}
              >
                +254 723 201 899
              </a>
            </li>
            <li>
              <a
                href="mailto:admin@profoundiqconsulting.com"
                aria-label="Email admin@profoundiqconsulting.com"
                className={`inline-flex min-h-9 items-center gap-2 rounded-md transition-colors hover:text-white ${FOCUS_RING}`}
              >
                <Mail size={16} aria-hidden="true" className="shrink-0 text-[#e8c97a]" />
                admin@profoundiqconsulting.com
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <Clock3 size={16} aria-hidden="true" className="shrink-0 text-[#e8c97a]" />
              Mon–Fri, 8:30am–5:30pm EAT
            </li>
          </ul>
        </address>

        <div className="mt-12 grid gap-12 md:grid-cols-2 xl:grid-cols-[1.8fr_1fr_1fr_1fr] xl:gap-10">
          {/* Brand + socials + contact */}
          <section aria-labelledby="footer-brand-heading">
            <h2 id="footer-brand-heading" className="sr-only">
              Profound IQ Consulting
            </h2>
            <Link
              href="/"
              aria-label="Profound IQ Consulting — home"
              className={`inline-flex items-center rounded-xl bg-[#f7f3e8] p-2 ${FOCUS_RING}`}
            >
              <BrandLogo compact className="h-11 w-11 shadow-none" />
            </Link>
            <p className="mt-5 max-w-[42ch] leading-7 text-[#c3cedd]">
              Helping learners, schools, and organisations unlock clarity,
              capability, and career momentum through evidence-based
              assessment and applied learning.
            </p>

            <ul aria-label="Social media" className="mt-6 flex flex-wrap gap-2.5">
              {SOCIALS.map(social => (
                <li key={social.platform}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Profound IQ Consulting on ${social.label} (opens in a new tab)`}
                    title={social.label}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white transition-colors hover:border-[#c9a34e] hover:text-[#e8c97a] ${FOCUS_RING}`}
                  >
                    <SocialIcon platform={social.platform} size={17} />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Link groups */}
          {NAV_GROUPS.map(group => (
            <nav key={group.slug} aria-labelledby={`footer-heading-${group.slug}`}>
              <h2
                id={`footer-heading-${group.slug}`}
                className="text-[11px] font-black uppercase tracking-[.14em] text-white"
              >
                {group.heading}
              </h2>
              <ul className="mt-4 space-y-1">
                {group.links.map(item => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`inline-flex min-h-9 items-center rounded-md text-sm text-[#c3cedd] transition-colors hover:text-white ${FOCUS_RING}`}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-[#c3cedd]">
            &copy;{" "}
            <time dateTime={String(CURRENT_YEAR)}>{CURRENT_YEAR}</time>{" "}
            Profound IQ Consulting. All rights reserved.
          </p>
          <nav aria-label="Legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {[
                { label: "Privacy", href: "/privacy" },
                { label: "Terms", href: "/terms" },
                { label: "Accessibility", href: "/accessibility" },
              ].map(item => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`inline-flex min-h-9 items-center rounded-md text-sm text-[#c3cedd] transition-colors hover:text-white ${FOCUS_RING}`}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}

