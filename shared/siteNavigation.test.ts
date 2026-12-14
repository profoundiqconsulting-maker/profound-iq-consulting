import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const header = readFileSync("client/src/components/header/Header.tsx", "utf8");
const headerNav = readFileSync(
  "client/src/components/header/PrimaryNav.tsx",
  "utf8"
);
const navData = readFileSync(
  "client/src/components/header/navData.ts",
  "utf8"
);
const siteNav = readFileSync(
  "client/src/components/SiteNavigation.tsx",
  "utf8"
);
const shell = readFileSync("client/src/pages/Home.tsx", "utf8");
const routes = readFileSync("client/src/App.tsx", "utf8");
const verification = readFileSync(
  "client/src/pages/CertificateVerification.tsx",
  "utf8"
);
const notFound = readFileSync("client/src/pages/NotFound.tsx", "utf8");
const brandLogo = readFileSync("client/src/components/BrandLogo.tsx", "utf8");

describe("sitewide navigation alignment", () => {
  it("keeps the primary public journey links in the shared shell", () => {
    const navSource = navData + header + headerNav;
    for (const path of [
      "/about",
      "/services",
      "/courses",
      "/assessment",
      "/careerpath",
      "/resources",
    ]) {
      expect(navSource).toContain(`href: "${path}"`);
    }
    expect(navSource).toContain(
      'aria-current={active ? "page" : undefined}'
    );
  });

  it("keeps public certificate sharing tied to the canonical verification URL", () => {
    expect(verification).toContain("PUBLISHED_SITE_ORIGIN");
    expect(verification).toContain("linkedin.com/sharing/share-offsite");
    expect(verification).toContain("facebook.com/sharer/sharer.php");
    expect(verification).toContain("wa.me/?text=");
    expect(verification).toContain("tiktok.com/share/video");
    expect(verification).toContain("recordCertificateShare");
  });

  it("registers credential verification routes before the catch-all fallback", () => {
    expect(routes).toContain('path="/verify/assessment"');
    expect(routes).toContain('path="/verify/certificate"');
    expect(routes).toContain('path="/verify/psychometric"');
    expect(routes.indexOf('path="/verify/assessment"')).toBeLessThan(
      routes.indexOf('path="/404"')
    );
  });

  it("keeps the custom 404 page pointed to the homepage", () => {
    expect(notFound).toContain('setLocation("/")');
    expect(notFound).toContain("Return to the Profound IQ Consulting homepage");
  });

  it("keeps shared branding and sticky navigation resilient", () => {
    expect(brandLogo).toContain('const LOGO_URL = "/ProfoundIQLogo.png"');
    expect(brandLogo).toContain("onError={() => setFailed(true)}");
    expect(brandLogo).toContain("data-brand-logo");
    expect(header).toContain("data-sticky-navigation");
    expect(header).toContain("sticky top-0 z-50");
    expect(header).toContain("data-compact={isCompact}");
    expect(header).toContain('aria-label="Profound IQ Consulting home"');
    expect(headerNav).toContain('aria-label="Primary navigation"');
  });

  it("keeps home navigation aligned with registered routes and mobile access", () => {
    const navSource = navData + header + headerNav;
    for (const path of [
      "/about",
      "/services",
      "/courses",
      "/assessment",
      "/careerpath",
      "/resources",
      "/contact",
    ]) {
      expect(navSource).toContain(`href: "${path}"`);
      expect(routes).toContain(`path="${path}"`);
    }
    expect(header).toContain("aria-label");
    expect(navData).toContain('href: "/assessment"');
    expect(routes).toContain('path="/verify/assessment"');
  });
});
