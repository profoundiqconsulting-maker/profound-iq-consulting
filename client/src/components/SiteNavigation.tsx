/* Profound IQ Consulting — Site navigation shell.
 *
 * Backward-compatible wrapper around the new conversion-focused Header
 * component (client/src/components/header/Header.tsx). Preserves all
 * existing props (variant, workspace breadcrumbs, certificate toast,
 * recent searches, theme toggle, etc.) while rendering the new
 * mega-menu navigation UI.
 */

import { type ReactNode } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Header } from "@/components/header";

type HeaderVariant = "home" | "public" | "journey" | "workspace";
type SiteUser = NonNullable<ReturnType<typeof useAuth>["user"]>;

type SiteNavigationProps = {
  variant?: HeaderVariant;
  activeSection?: string;
  contextLabel?: string;
  breadcrumbs?: { label: string; href?: string }[];
  searchOpen?: boolean;
  setSearchOpen?: (open: boolean) => void;
  role?: "user" | "staff" | "admin";
  user?: SiteUser;
  showAuthActions?: boolean;
  hideSignup?: boolean;
  actions?: ReactNode;
  leadingAction?: ReactNode;
};

export function SiteNavigation({
  variant = "public",
  activeSection,
  contextLabel,
  breadcrumbs = [],
  searchOpen,
  setSearchOpen,
  role,
  user: suppliedUser,
  showAuthActions = true,
  hideSignup = false,
  actions,
  leadingAction,
}: SiteNavigationProps) {
  return (
    <Header
      variant={variant === "public" || variant === "workspace" ? variant : "public"}
      activeSection={activeSection}
      contextLabel={contextLabel}
      breadcrumbs={breadcrumbs}
      searchOpen={searchOpen}
      setSearchOpen={setSearchOpen}
      role={role}
      user={suppliedUser}
      showAuthActions={showAuthActions}
      hideSignup={hideSignup}
      actions={actions}
      leadingAction={leadingAction}
    />
  );
}

