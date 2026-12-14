import { useEffect, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { useNavAnalytics } from "./hooks/useNavAnalytics";
import { SEARCH_ITEMS } from "./navData";

type SearchOverlayProps = {
  open: boolean;
  onClose: () => void;
  onQueryChange: (query: string) => void;
  query: string;
};

export function SearchOverlay({
  open,
  onClose,
  onQueryChange,
  query,
}: SearchOverlayProps) {
  const { track } = useNavAnalytics();
  const [selectedSearchIndex, setSelectedSearchIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const searchResults = query.trim()
    ? SEARCH_ITEMS.filter(
        item =>
          `${item.label} ${item.service}`.toLowerCase().includes(query.trim().toLowerCase())
      )
    : [];

  useEffect(() => {
    setSelectedSearchIndex(0);
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const handleSelect = (item: typeof SEARCH_ITEMS[number]) => {
    track("nav_search_select", { label: item.label, href: item.href });
    onClose();
    window.location.href = item.href;
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col bg-[#f7f3e8] text-[#16243d]"
      aria-modal="true"
      role="dialog"
      aria-label="Search services and topics"
    >
      <div className="border-b border-[#16243d]/10 px-6 py-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close search"
          className="p-2 text-[#657084] hover:text-[#16243d]"
        >
          <X size={16} />
        </button>
        <div className="flex-1 flex items-center gap-2 border border-[#16243d]/20 px-3">
          <Search size={16} className="text-[#7d5e1e]" aria-hidden="true" />
          <input
            ref={inputRef}
            autoFocus
            value={query}
            onChange={e => onQueryChange(e.target.value)}
            aria-label="Search services and topics"
            placeholder="Search assessments, courses, and topics"
            className="min-w-0 flex-1 bg-transparent py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-[#c9a34e]"
          />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6">
        {!query && (
          <div className="py-4">
            <p className="px-3 pb-2 text-[11px] font-bold uppercase tracking-[.12em] text-[#7d5e1e]">
              Popular topics
            </p>
            <div className="space-y-1 px-3">
              {SEARCH_ITEMS.slice(0, 6).map(item => (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => handleSelect(item)}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-[#ead9ae]"
                >
                  <span className="min-w-0 truncate font-semibold">{item.label}</span>
                  <span className="ml-auto text-[11px] uppercase tracking-[.12em] text-[#7d5e1e]">
                    {item.service}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
        {query && (
          <div role="listbox" aria-label="Search results">
            {searchResults.length ? (
              searchResults.map((item, index) => (
                <button
                  key={`${item.service}-${item.label}`}
                  id={`site-search-result-${index}`}
                  role="option"
                  aria-selected={index === selectedSearchIndex}
                  onMouseEnter={() => setSelectedSearchIndex(index)}
                  onClick={() => handleSelect(item)}
                  className={`block px-3 py-3 text-sm hover:bg-[#ead9ae] ${
                    index === selectedSearchIndex ? "bg-[#ead9ae]" : ""
                  }`}
                >
                  <span className="block font-semibold">{item.label}</span>
                  <span className="mt-1 block text-[11px] uppercase tracking-[.12em] text-[#7d5e1e]">
                    {item.service}
                  </span>
                </button>
              ))
            ) : (
              <p className="px-3 py-3 text-sm text-[#657084]">
                No matching topics yet.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

