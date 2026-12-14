/* Profound IQ Consulting — Sticky CareerPath downloads trigger.
 *
 * Floating action button that opens a panel listing every career path
 * assessment the user has completed, with per-item report/certificate
 * downloads.
 */
import { useState } from "react";
import { Download, Award, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import type { CareerPathReport } from "@shared/careerPath";

type CareerPathDownloadAllProps = {
  className?: string;
};

export function CareerPathDownloadAllButton({
  className,
}: CareerPathDownloadAllProps) {
  const { data: currentUser } = trpc.auth.me.useQuery();
  const { data: careerHistory = [], isLoading } = trpc.careerPath.history.useQuery(
    undefined,
    { enabled: Boolean(currentUser), retry: false }
  );
  const downloadReportPdf = trpc.careerPath.downloadReport.useMutation();
  const [open, setOpen] = useState(false);

  const paidReports = careerHistory.filter(
    (item: any) => item.paymentStatus === "paid" && item.paystackReference
  );

  const handleDownload = (reference: string) => {
    if (!reference) return;
    downloadReportPdf.mutate(
      { reference },
      {
        onSuccess: data => {
          const binary = atob(data.data);
          const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
          const blob = new Blob([bytes], { type: data.contentType });
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.download = data.filename;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          URL.revokeObjectURL(url);
          toast.success("Report downloaded");
        },
        onError: () =>
          toast.error("Unable to download report. Please try again."),
      }
    );
  };

  if (!currentUser) return null;

  return (
    <>
      {/* Sticky floating trigger */}
      <button
        onClick={() => setOpen(true)}
        disabled={isLoading || paidReports.length === 0}
        className={cn(
          "fixed bottom-6 right-6 z-[60] flex h-12 w-12 items-center justify-center rounded-full border border-white bg-[#101d35] text-[#f7f3e8] shadow-xl shadow-[#101d35]/40 transition-all hover:bg-[#c9a34e] hover:text-[#101d35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f0c967] focus-visible:ring-offset-2 focus-visible:ring-offset-[#101d35]",
          className,
          paidReports.length === 0 && "opacity-40 cursor-not-allowed"
        )}
        aria-label="Download all CareerPath certificates and reports"
        aria-haspopup="dialog"
        aria-expanded={open}
        title={paidReports.length === 0 ? "No reports available" : "Download all certificates"}
      >
        {isLoading ? (
          <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin" />
        ) : (
          <Download size={16} />
        )}
      </button>

      {/* Popover panel */}
      {open && (
        <div
          className="fixed inset-0 z-[61] bg-[#101d35]/30 backdrop-blur-sm"
          aria-hidden="true"
          onClick={() => setOpen(false)}
        />
      )}
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="CareerPath certificates & reports"
          className="fixed bottom-6 right-6 z-[62] w-full sm:w-[420px] max-h-[600px] rounded-2xl border border-[#c9a34e]/60 bg-[#f7f3e8] text-[#16243d] shadow-2xl overflow-hidden flex flex-col print:hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#16243d]/20 bg-[#101d35]/20">
            <h2 className="text-sm font-bold uppercase tracking-[.14em] text-[#16243d]">
              Certificates & Reports
            </h2>
            <button
              onClick={() => setOpen(false)}
              aria-label="Close downloads panel"
              className="p-2 hover:bg-[#16243d]/10 rounded-full transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">
            {paidReports.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Award className="mb-2 h-8 w-8 text-[#c9a34e]/40" aria-hidden="true" />
                <p className="text-sm text-[#657084]">
                  No certificates or reports available yet.
                </p>
              </div>
            ) : (
              <ul role="list" aria-label="CareerPath certificates and reports">
                {paidReports.map((item: any) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between px-4 py-3 border-b border-[#16243d]/10 last:border-0"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#16243d] truncate" title={item.receiptTitle || "CareerPath Assessment"}>
                        {item.receiptTitle || "CareerPath Assessment"}
                      </p>
                      <p className="text-[11px] text-[#657084] truncate" title={dateIssued(item.createdAt)}>
                        {dateIssued(item.createdAt)}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        setOpen(false);
                        handleDownload(item.paystackReference);
                      }}
                      className="bg-[#101d35] text-[#f7f3e8] hover:bg-[#c9a34e] hover:text-[#101d35] px-3"
                    >
                      <Download size={12} className="mr-1.5" />
                      Download
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="px-4 py-3 border-t border-[#16243d]/20 bg-[#101d35]/20 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setOpen(false)}
              className="w-full border-[#16243d]/30 text-[#16243d] hover:bg-[#16243d]/10"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

function dateIssued(value: any) {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("en-KE", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

