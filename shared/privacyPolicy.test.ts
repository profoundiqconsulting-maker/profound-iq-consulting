import { describe, expect, it, vi } from "vitest";

vi.mock("@shared/siteOrigin", () => {
  const origin = "http://localhost:3000";
  return {
    PUBLISHED_SITE_ORIGIN: origin,
    publishedSiteUrl: (path = "") =>
      `${origin}${path.startsWith("/") || path.length === 0 ? path : `/${path}`}`,
  };
});

import { buildSitemapXml } from "../server/seoRoutes";
import { getSeo } from "../client/src/components/SeoHead";
import { CONSENT_KEY } from "../client/src/components/CookieConsent";

describe("Privacy Policy page", () => {
  it("has dedicated indexable metadata", () => {
    const seo = getSeo("/privacy");
    expect(seo.title).toBe("Privacy Policy | Profound IQ Consulting");
    expect(seo.noIndex).not.toBe(true);
    expect(seo.canonical).toBe("/privacy");
  });

  it("canonicalises the legacy /privacy-policy path to /privacy", () => {
    const seo = getSeo("/privacy-policy");
    expect(seo.title).toBe("Privacy Policy | Profound IQ Consulting");
    expect(seo.canonical).toBe("/privacy");
  });

  it("is included in the public sitemap", () => {
    const sitemap = buildSitemapXml([]);
    expect(sitemap).toContain("http://localhost:3000/privacy");
    expect(sitemap).toContain("http://localhost:3000/terms");
    expect(sitemap).toContain("http://localhost:3000/cookies");
    expect(sitemap).toContain("http://localhost:3000/accessibility");
  });

  it("has dedicated Terms of Service metadata and a stable consent key", () => {
    const seo = getSeo("/terms");
    expect(seo.title).toBe("Terms of Service | Profound IQ Consulting");
    expect(seo.noIndex).not.toBe(true);
    expect(seo.canonical).toBe("/terms");
    expect(CONSENT_KEY).toBe("profound-iq-cookie-consent");
  });

  it("has dedicated Cookie Policy and Accessibility metadata", () => {
    const cookies = getSeo("/cookies");
    expect(cookies.title).toBe("Cookie Policy | Profound IQ Consulting");
    expect(cookies.noIndex).not.toBe(true);
    expect(cookies.canonical).toBe("/cookies");
    const accessibility = getSeo("/accessibility");
    expect(accessibility.title).toBe(
      "Accessibility Statement | Profound IQ Consulting"
    );
    expect(accessibility.noIndex).not.toBe(true);
    expect(accessibility.canonical).toBe("/accessibility");
  });
});
