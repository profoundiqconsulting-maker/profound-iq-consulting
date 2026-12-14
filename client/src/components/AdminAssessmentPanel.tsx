import { useMemo } from "react";
import { Download, RefreshCw } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function AdminAssessmentPanel() {
  const overview = trpc.assessment.adminOverview.useQuery(undefined, {
    retry: false,
    refetchInterval: 15000,
  });

  const download = trpc.assessment.adminDownloadAssessmentReport.useMutation();

  const rows = useMemo(() => overview.data?.attempts ?? [], [overview.data]);

  return (
    <section className="mt-8 border border-[#16243d]/15 bg-white/55 p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-[var(--brand)]">Assessment observatory</p>
          <h2 className="display mt-2 text-2xl">Self-assessment attempts.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--fg-muted)]">
            Review assessment starts, payment status, and report delivery
            outcomes without exposing respondent content.
          </p>
        </div>
        <RefreshCw
          size={17}
          className={
            overview.isFetching
              ? "animate-spin text-[var(--brand)]"
              : "text-[var(--brand)]"
          }
          aria-label="Assessment overview refreshes automatically"
        />
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#16243d]/10">
              <th className="py-2 pr-4 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg-muted)]">
                Name
              </th>
              <th className="py-2 pr-4 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg-muted)]">
                Email
              </th>
              <th className="py-2 pr-4 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg-muted)]">
                Payment
              </th>
              <th className="py-2 pr-4 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg-muted)]">
                Reference
              </th>
              <th className="py-2 pr-4 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg-muted)]">
                Report
              </th>
              <th className="py-2 text-[11px] font-black uppercase tracking-[.12em] text-[var(--fg-muted)]">
                Started
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(row => (
              <tr key={row.id} className="border-b border-[#16243d]/5">
                <td className="py-2 pr-4 font-medium text-[var(--fg)]">
                  {row.name}
                </td>
                <td className="py-2 pr-4 text-[var(--fg-muted)]">{row.email}</td>
                <td className="py-2 pr-4">
                  <span
                    className={
                      row.paymentStatus === "paid"
                        ? "text-[var(--success)]"
                        : "text-[var(--brand)]"
                    }
                  >
                    {row.paymentStatus}
                  </span>
                </td>
                <td className="py-2 pr-4 text-[var(--fg-muted)]">
                  {row.paystackReference ?? "—"}
                </td>
                <td className="py-2 pr-4">
                  {row.paymentStatus === "paid" ? (
                    <button
                      type="button"
                      onClick={() =>
                        download.mutate(
                          { attemptId: row.id },
                          {
                            onSuccess: (result: {
                              contentType: string;
                              filename: string;
                              data: string;
                            }) => {
                              const binary = atob(result.data);
                              const bytes = Uint8Array.from(binary, char =>
                                char.charCodeAt(0)
                              );
                              const blob = new Blob([bytes], {
                                type: result.contentType,
                              });
                              const url = URL.createObjectURL(blob);
                              const anchor = document.createElement("a");
                              anchor.href = url;
                              anchor.download = result.filename;
                              document.body.appendChild(anchor);
                              anchor.click();
                              anchor.remove();
                              URL.revokeObjectURL(url);
                            },
                          }
                        )
                      }
                      disabled={download.isPending}
                      className="inline-flex items-center gap-1 text-[var(--brand)] underline underline-offset-4 hover:text-[#5c4513] disabled:opacity-50"
                    >
                      <Download size={13} />
                      PDF
                    </button>
                  ) : (
                    <span className="text-xs text-[var(--fg-muted)]">
                      Pending payment
                    </span>
                  )}
                </td>
                <td className="py-2 text-[var(--fg-muted)]">
                  {new Date(row.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td
                  colSpan={6}
                  className="py-6 text-center text-xs text-[var(--fg-muted)]"
                >
                  No assessment attempts yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

