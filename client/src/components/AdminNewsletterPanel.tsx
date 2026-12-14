import { useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Download,
  Mail,
  RefreshCw,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { DashboardPagination } from "@/components/DashboardPagination";
import { useAdminTableState } from "@/hooks/useAdminTableState";

const PAGE_SIZE = 10;

type SubscriberStatus = "pending" | "confirmed" | "subscribed" | "unsubscribed";
type SubscriberFilters = {
  search: string;
  status: "all" | SubscriberStatus;
  fromDate: string;
  toDate: string;
};

export default function AdminNewsletterPanel() {
  const table = useAdminTableState("newsletter", {
    search: "",
    status: "all" as SubscriberFilters["status"],
    fromDate: "",
    toDate: "",
    page: 1,
  });
  const { state, setValue } = table;
  const filters = useMemo(
    () => ({
      search: state.search,
      status: state.status,
      fromDate: state.fromDate,
      toDate: state.toDate,
    }),
    [state.search, state.status, state.fromDate, state.toDate]
  );
  const setFilter = <K extends keyof SubscriberFilters>(
    key: K,
    value: SubscriberFilters[K]
  ) => {
    setValue(key, value as any);
    setValue("page", 1);
  };

  const queryInput = useMemo(
    () => ({
      page: state.page,
      pageSize: PAGE_SIZE,
      search: filters.search || undefined,
      status: filters.status,
      fromDate: filters.fromDate || undefined,
      toDate: filters.toDate || undefined,
    }),
    [filters, state.page]
  );
  const subscribers = trpc.newsletter.subscribers.useQuery(queryInput, {
    retry: false,
    refetchInterval: 30000,
  });
  const exportInput = useMemo(
    () => ({
      search: filters.search || undefined,
      status: filters.status,
      fromDate: filters.fromDate || undefined,
      toDate: filters.toDate || undefined,
    }),
    [filters]
  );
  const exportCsv = trpc.newsletter.exportCsv.useQuery(exportInput, {
    enabled: false,
    retry: false,
  });
  const setStatus = trpc.newsletter.setStatus.useMutation({
    onSuccess: () => subscribers.refetch(),
    onError: error =>
      toast.error(error.message || "Unable to update subscriber status."),
  });
  const schedule = trpc.admin.biweeklyNewsletterSchedule.useQuery(undefined, {
    retry: false,
    refetchInterval: 30000,
  });
  const enableSchedule =
    trpc.admin.enableBiweeklyNewsletterSchedule.useMutation({
      onSuccess: result => {
        toast.success(
          result.alreadyEnabled
            ? "Bi-weekly newsletter schedule is already enabled."
            : "Bi-weekly newsletter schedule enabled."
        );
        schedule.refetch();
      },
      onError: error =>
        toast.error(error.message || "Unable to enable newsletter scheduling."),
    });

  const clearFilters = () => {
    setValue("search", "");
    setValue("status", "all");
    setValue("fromDate", "");
    setValue("toDate", "");
    setValue("page", 1);
  };
  const hasFilters = Boolean(
    state.search || state.fromDate || state.toDate || state.status !== "all"
  );

  const downloadCsv = async () => {
    const result = await exportCsv.refetch();
    if (!result.data) {
      toast.error(
        result.error?.message || "Unable to prepare the subscriber export."
      );
      return;
    }
    const blob = new Blob([result.data.csv], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = result.data.filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success("Filtered newsletter subscriber CSV downloaded.");
  };

  return (
    <section
      id="newsletter-subscribers"
      className="mt-10 scroll-mt-8 border border-[var(--brand)]/45 bg-[#fffaf0] p-5 sm:p-6"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-[#16243d]/10 pb-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow text-[var(--brand)]">Audience / newsletter</p>
          <h2 className="display mt-2 text-2xl">
            Keep the conversation permission-based.
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--fg-muted)]">
            Review consented Insights subscribers, narrow the list by email,
            status, or consent date, and export only the records needed for an
            approved communication workflow.
          </p>
        </div>
        <button
          type="button"
          onClick={downloadCsv}
          disabled={exportCsv.isFetching}
          className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#16243d]/25 px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[var(--fg)] transition-colors hover:border-[var(--brand)] hover:bg-white disabled:cursor-wait disabled:opacity-50"
        >
          {exportCsv.isFetching ? (
            <RefreshCw size={14} className="animate-spin" />
          ) : (
            <Download size={14} />
          )}{" "}
          {exportCsv.isFetching ? "Preparing…" : "Export filtered CSV"}
        </button>
      </div>
      <div className="dark mt-5 flex flex-col gap-3 border border-[var(--brand)]/35 bg-[#16243d] p-4 text-[var(--fg)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[11px] font-black uppercase tracking-[.12em] text-[var(--brand-light)]">
            Delivery / bi-weekly newsletter
          </p>
          <p className="mt-1 text-sm text-[var(--fg-muted)]">
            Sends the latest published Insights to confirmed subscribers every
            other Monday at 09:00 UTC.
          </p>
          {schedule.data?.config?.lastRunAt && (
            <p className="mt-1 text-xs text-[var(--fg-muted)]">
              Last run:{" "}
              {new Date(schedule.data.config.lastRunAt).toLocaleString()}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => enableSchedule.mutate()}
          disabled={
            Boolean(schedule.data?.config?.scheduleTaskUid) ||
            enableSchedule.isPending
          }
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 border border-[var(--brand)] px-4 py-3 text-[11px] font-black uppercase tracking-[.1em] text-[var(--fg)] hover:bg-[var(--brand)] hover:text-[var(--brand-fg)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            className={enableSchedule.isPending ? "animate-spin" : ""}
          />{" "}
          {schedule.data?.config?.scheduleTaskUid
            ? "Schedule enabled"
            : enableSchedule.isPending
              ? "Enabling…"
              : "Enable schedule"}
        </button>
      </div>
      <div className="mt-5 grid gap-3 border border-[#16243d]/10 bg-white/55 p-4 md:grid-cols-[1.4fr_.8fr_.8fr_.8fr_auto] md:items-end">
        <label className="grid gap-2 text-xs font-bold uppercase tracking-[.08em] text-[var(--fg-muted)]">
          Search email or source
          <span className="flex min-h-11 items-center gap-2 border border-[#16243d]/15 bg-[#fffaf0] px-3">
            <Search size={15} className="text-[var(--brand)]" />
            <input
              id="newsletter-search"
              name="search"
              value={filters.search}
              onChange={event => setFilter("search", event.target.value)}
              placeholder="e.g. learner@example.com"
              aria-label="Search newsletter subscribers"
              className="w-full bg-transparent text-sm font-normal normal-case tracking-normal text-[var(--fg)] outline-none transition-colors focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30"
            />
          </span>
        </label>
        <label className="grid gap-2 text-xs font-bold uppercase tracking-[.08em] text-[var(--fg-muted)]">
          Status
          <select
            id="newsletter-status"
            name="status"
            value={state.status}
            onChange={event =>
              setFilter(
                "status",
                event.target.value as SubscriberFilters["status"]
              )
            }
            aria-label="Filter newsletter subscribers by status"
            className="min-h-11 border border-[#16243d]/15 bg-[#fffaf0] px-3 text-sm font-normal normal-case tracking-normal text-[var(--fg)] outline-none transition-colors focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending confirmation</option>
            <option value="confirmed">Confirmed</option>
            <option value="subscribed">Legacy subscribed</option>
            <option value="unsubscribed">Unsubscribed</option>
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold uppercase tracking-[.08em] text-[var(--fg-muted)]">
          From date
          <input
            id="newsletter-from-date"
            name="fromDate"
            type="date"
            value={state.fromDate}
            onChange={event => setFilter("fromDate", event.target.value)}
            aria-label="Newsletter subscriber start date"
            className="min-h-11 border border-[#16243d]/15 bg-[#fffaf0] px-3 text-sm font-normal normal-case tracking-normal text-[var(--fg)] outline-none transition-colors focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30"
          />
        </label>
        <label className="grid gap-2 text-xs font-black uppercase tracking-[.08em] text-[var(--fg-muted)]">
          To date
          <input
            id="newsletter-to-date"
            name="toDate"
            type="date"
            value={state.toDate}
            onChange={event => setFilter("toDate", event.target.value)}
            aria-label="Newsletter subscriber end date"
            className="min-h-11 border border-[#16243d]/15 bg-[#fffaf0] px-3 text-sm font-normal normal-case tracking-normal text-[var(--fg)] outline-none transition-colors focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/30"
          />
        </label>
        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="inline-flex min-h-11 items-center justify-center gap-2 border border-[#16243d]/20 px-3 text-[11px] font-black uppercase tracking-[.08em] text-[var(--fg-muted)] hover:border-[var(--brand)] hover:text-[var(--fg)] disabled:opacity-40"
        >
          <SlidersHorizontal size={14} /> Clear
        </button>
      </div>
      {subscribers.isLoading ? (
        <div className="mt-6 flex items-center gap-3 text-sm text-[var(--fg-muted)]">
          <RefreshCw size={16} className="animate-spin text-[var(--brand)]" />{" "}
          Loading subscribers…
        </div>
      ) : subscribers.isError ? (
        <div
          className="mt-6 flex items-start gap-3 border-l-2 border-red-700 bg-red-50 p-4 text-sm text-red-900"
          role="alert"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>
            Unable to load newsletter subscribers. Please refresh and try again.
          </span>
        </div>
      ) : (
        <>
          <div className="mt-5 flex items-center gap-3 text-xs font-bold uppercase tracking-[.1em] text-[var(--fg-muted)]">
            <Mail size={15} className="text-[var(--brand)]" />{" "}
            {subscribers.data?.total ?? 0} matching address
            {(subscribers.data?.total ?? 0) === 1 ? "" : "es"}
          </div>
          {(subscribers.data?.rows.length ?? 0) === 0 ? (
            <div className="mt-5 border border-dashed border-[#16243d]/20 bg-white/60 p-5 text-sm text-[var(--fg-muted)]">
              No newsletter subscribers match the current filters.
            </div>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead className="border-b border-[#16243d]/15 text-[11px] uppercase tracking-[.12em] text-[var(--fg-muted)]">
                  <tr>
                    <th className="py-3 pr-4">Email</th>
                    <th className="py-3 pr-4">Source</th>
                    <th className="py-3 pr-4">Status</th>
                    <th className="py-3">Consented</th>
                  </tr>
                </thead>
                <tbody>
                  {subscribers.data?.rows.map(subscriber => (
                    <tr
                      key={subscriber.id}
                      className="border-b border-[#16243d]/10"
                    >
                      <td className="py-3 pr-4 font-semibold">
                        {subscriber.email}
                      </td>
                      <td className="py-3 pr-4 text-xs text-[var(--fg-muted)]">
                        {subscriber.source}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          id={`newsletter-status-${subscriber.id}`}
                          name={`subscriber-status-${subscriber.id}`}
                          value={subscriber.status as SubscriberStatus}
                          onChange={event =>
                            setStatus.mutate({
                              id: subscriber.id,
                              status: event.target.value as SubscriberStatus,
                            })
                          }
                          aria-label={`Update status for ${subscriber.email}`}
                          className={`border-0 bg-transparent p-0 text-xs font-bold outline-none focus:ring-2 focus:ring-[var(--brand)]/40 ${subscriber.status === "confirmed" || subscriber.status === "subscribed" ? "text-emerald-800" : subscriber.status === "unsubscribed" ? "text-[#8b4f63]" : "text-[var(--brand)]"}`}
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="subscribed">Subscribed</option>
                          <option value="unsubscribed">Unsubscribed</option>
                        </select>
                      </td>
                      <td className="py-3 text-xs text-[var(--fg-muted)]">
                        {new Date(subscriber.consentedAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <DashboardPagination
            page={subscribers.data?.page ?? state.page}
            pageCount={subscribers.data?.pageCount ?? 1}
            totalItems={subscribers.data?.total ?? 0}
            pageSize={PAGE_SIZE}
            onPageChange={page => setValue("page", page)}
            itemLabel="newsletter subscribers"
          />
        </>
      )}
    </section>
  );
}

