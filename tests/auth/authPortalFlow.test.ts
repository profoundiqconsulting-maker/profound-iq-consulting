import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  isPortalSlug,
  resolvePostLoginStep,
  validPortalEnrollments,
  type UserPortalEnrollment,
} from "../../shared/authPortal";

const portalHome = (slug: string) => `/portal/${slug}/home`;
const enrollment = (portal: string): UserPortalEnrollment => ({
  portal,
  role: "learner",
  acceptedAt: new Date("2026-01-01T00:00:00Z"),
});

describe("portal slug validation", () => {
  it("accepts the four published portal slugs only", () => {
    for (const slug of ["junior", "senior", "professional", "organisation"]) {
      expect(isPortalSlug(slug)).toBe(true);
    }
    expect(isPortalSlug("admin")).toBe(false);
    expect(isPortalSlug("")).toBe(false);
    expect(isPortalSlug(undefined)).toBe(false);
    expect(isPortalSlug(42)).toBe(false);
  });

  it("drops unknown slugs and duplicates", () => {
    const cleaned = validPortalEnrollments([
      enrollment("senior"),
      enrollment("bogus"),
      enrollment("senior"),
      enrollment("professional"),
    ]);
    expect(cleaned.map(entry => entry.portal)).toEqual(["senior", "professional"]);
  });
});

describe("resolvePostLoginStep", () => {
  it("explicit returnTo always wins", () => {
    const step = resolvePostLoginStep({
      portals: [enrollment("senior"), enrollment("professional")],
      explicitReturnTo: "/courses/example?workspace=1",
      requestedPortal: "professional",
      portalHome,
    });
    expect(step).toEqual({ action: "navigate", path: "/courses/example?workspace=1" });
  });

  it("requested portal wins when the account is enrolled in it", () => {
    const step = resolvePostLoginStep({
      portals: [enrollment("senior"), enrollment("professional")],
      requestedPortal: "professional",
      portalHome,
    });
    expect(step).toEqual({ action: "navigate", path: "/portal/professional/home" });
  });

  it("requested portal is ignored when not enrolled", () => {
    const step = resolvePostLoginStep({
      portals: [enrollment("senior")],
      requestedPortal: "junior",
      portalHome,
    });
    expect(step).toEqual({ action: "navigate", path: "/portal/senior/home" });
  });

  it("single enrollment navigates straight to its portal home", () => {
    expect(
      resolvePostLoginStep({ portals: [enrollment("junior")], portalHome })
    ).toEqual({ action: "navigate", path: "/portal/junior/home" });
  });

  it("multiple enrollments require the portal-selection step", () => {
    const step = resolvePostLoginStep({
      portals: [enrollment("senior"), enrollment("organisation")],
      portalHome,
    });
    expect(step.action).toBe("choose");
    if (step.action === "choose") {
      expect(step.portals.map(entry => entry.portal)).toEqual([
        "senior",
        "organisation",
      ]);
    }
  });

  it("no enrollments fall back to the portal index", () => {
    expect(resolvePostLoginStep({ portals: [], portalHome })).toEqual({
      action: "navigate",
      path: "/portal",
    });
    expect(resolvePostLoginStep({ portals: undefined, portalHome })).toEqual({
      action: "navigate",
      path: "/portal",
    });
  });
});

describe("auth portal wiring contracts", () => {
  const authSource = readFileSync(
    resolve(process.cwd(), "client/src/pages/Auth.tsx"),
    "utf8"
  );
  const routersSource = readFileSync(
    resolve(process.cwd(), "server/routers.ts"),
    "utf8"
  );
  const schemaSource = readFileSync(
    resolve(process.cwd(), "drizzle/schema.ts"),
    "utf8"
  );
  const migrationSource = readFileSync(
    resolve(process.cwd(), "drizzle/0085_user_portals.sql"),
    "utf8"
  );

  it("schema models portals and user_portals with enrollment metadata", () => {
    expect(schemaSource).toContain('mysqlTable("portals"');
    expect(schemaSource).toContain('mysqlTable(\n  "user_portals"');
    expect(schemaSource).toContain('timestamp("invitedAt")');
    expect(schemaSource).toContain('timestamp("acceptedAt")');
    expect(schemaSource).toContain("user_portals_user_portal_unique");
  });

  it("migration creates both tables and seeds the five portals", () => {
    expect(migrationSource).toContain("CREATE TABLE `portals`");
    expect(migrationSource).toContain("CREATE TABLE `user_portals`");
    for (const slug of ["junior", "senior", "tertiary", "professional", "organisation"]) {
      expect(migrationSource).toContain(`'${slug}'`);
    }
  });

  it("register enrolls the chosen portal and rejects unknown slugs", () => {
    expect(routersSource).toContain("isPortalSlug(input.portal)");
    expect(routersSource).toContain("await enrollUserPortal({");
    expect(routersSource).toContain("checkEmailAvailability: publicProcedure");
  });

  it("auth.me and login return portal enrollments", () => {
    expect(routersSource).toContain("await getUserPortals(user.openId)");
    expect(routersSource).toContain("getUserPortals(opts.ctx.user.openId)");
    expect(routersSource).toContain("return { ...opts.ctx.user, portals }");
  });

  it("auth page validates email inline and only offers portal choice for multi-portal accounts", () => {
    expect(authSource).toContain("checkEmailAvailability");
    expect(authSource).toContain("setTimeout(() => setDebouncedEmail(email.trim()), 400)");
    expect(authSource).toContain("resolvePostLoginStep({");
    expect(authSource).toContain("(user.portals?.length ?? 0) > 1");
    expect(authSource).toContain("pendingPortalChoice");
    expect(authSource).not.toContain("/api/oauth/google/start");
    expect(authSource).not.toContain("/api/oauth/linkedin/start");
  });

  it("useAuth exposes portals and usePortal resolves the active portal", () => {
    const useAuthSource = readFileSync(
      resolve(process.cwd(), "client/src/_core/hooks/useAuth.ts"),
      "utf8"
    );
    const usePortalSource = readFileSync(
      resolve(process.cwd(), "client/src/_core/hooks/usePortal.ts"),
      "utf8"
    );
    expect(useAuthSource).toContain("portals: meQuery.data?.portals ?? []");
    expect(useAuthSource).toContain("primaryPortal");
    expect(usePortalSource).toContain("export function usePortal()");
    expect(usePortalSource).toContain("needsPortalChoice");
  });
});
