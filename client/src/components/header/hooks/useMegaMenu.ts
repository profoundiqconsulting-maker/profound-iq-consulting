import { useState, useCallback } from "react";
import type { MegaMenuSection } from "../types";

export function useMegaMenu() {
  const [openSection, setOpenSection] = useState<MegaMenuSection | null>(null);

  const openSectionFor = useCallback((section: MegaMenuSection) => {
    setOpenSection(section);
  }, []);

  const closeSection = useCallback(() => {
    setOpenSection(null);
  }, []);

  return {
    openSection,
    isOpen: (section: MegaMenuSection) => openSection === section,
    openSectionFor,
    closeSection,
  } as const;
}
