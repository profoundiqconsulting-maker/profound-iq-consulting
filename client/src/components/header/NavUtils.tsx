import { useState } from "react";
import { useTheme } from "@/contexts/ThemeContext";
import { Sun, Moon, Globe, DollarSign } from "lucide-react";
import { useNavAnalytics } from "./hooks/useNavAnalytics";

export interface SelectorProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function LanguageSelector({ open, setOpen }: SelectorProps) {
  const { track } = useNavAnalytics();
  const [selectedCode, setSelectedCode] = useState<string>("en");

  return (
    <div className="relative group">
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          track("nav_language_toggle", { language: selectedCode });
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select language"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-[#e1e7f0] transition-colors hover:border-[#c9a34e] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]"
      >
        <Globe size={17} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[80] w-56 border border-[#c9a34e]/60 bg-[#f7f3e8] p-2 text-[#16243d] shadow-xl">
          <button
            type="button"
            onClick={() => {
              setSelectedCode("en");
              setOpen(false);
              track("nav_language_select", { language: "en" });
            }}
            className={`flex items-center gap-2 px-3 py-3 text-sm ${selectedCode === "en" ? "bg-[#ead9ae]" : "hover:bg-[#ead9ae]"}`}
          >
            <span className="text-[#7d5e1e] font-semibold">English</span>
            {selectedCode === "en" && <span className="ml-auto text-[11px]">Active</span>}
          </button>
        </div>
      )}
    </div>
  );
}

export function CurrencySelector({ open, setOpen }: SelectorProps) {
  const { track } = useNavAnalytics();
  const [selectedCode, setSelectedCode] = useState<string>("KES");

  return (
    <div className="relative group">
      <button
        type="button"
        onClick={() => {
          setOpen(!open);
          track("nav_currency_toggle", { currency: selectedCode });
        }}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="Select currency"
        className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/40 text-[#e1e7f0] transition-colors hover:border-[#c9a34e] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]"
      >
        <DollarSign size={17} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-[calc(100%+8px)] z-[80] w-56 border border-[#c9a34e]/60 bg-[#f7f3e8] p-2 text-[#16243d] shadow-xl">
          <button
            type="button"
            onClick={() => {
              setSelectedCode("KES");
              setOpen(false);
              track("nav_currency_select", { currency: "KES" });
            }}
            className={`flex items-center gap-2 px-3 py-3 text-sm ${selectedCode === "KES" ? "bg-[#ead9ae]" : "hover:bg-[#ead9ae]"}`}
          >
            <span className="text-[#7d5e1e] font-semibold">KES</span>
            {selectedCode === "KES" && <span className="ml-auto text-[11px]">Active</span>}
          </button>
        </div>
      )}
    </div>
  );
}

