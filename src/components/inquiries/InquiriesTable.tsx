"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Clock4, Download, Inbox, Search, X } from "lucide-react";
import { toast } from "sonner";

import {
  bulkUpdateInquiryStatus,
  exportInquiriesCsv,
  type InquiryStatusValue,
} from "@/app/actions/inquiries";
import { Badge, Button, Card, Checkbox, EmptyState, Input } from "@/components/ui";
import { DUE_OPTIONS } from "@/lib/inquiry-filters";
import { CHANNELS, USE_CASES } from "@/lib/inquiry-labels";
import { cn, formatBDT } from "@/lib/utils";

export interface InquiryRow {
  id: string;
  ref: string;
  status: InquiryStatusValue;
  source: string;
  name: string | null;
  company: string | null;
  phone: string | null;
  purpose: string | null;
  channel: string | null;
  neededBy: string | null;
  /** New for more than one working day. */
  overdue: boolean;
  totalEstimate: number | null;
  createdAt: string;
  summary: string;
}

export const STATUS_TONE = {
  NEW: "brand",
  CONTACTED: "info",
  QUOTED: "warning",
  WON: "success",
  LOST: "muted",
  SPAM: "muted",
} as const;

/** The sales pipeline, in order. */
export const PIPELINE: InquiryStatusValue[] = [
  "NEW",
  "CONTACTED",
  "QUOTED",
  "WON",
  "LOST",
  "SPAM",
];

const FILTERS: { key: string; label: string; options: [string, string][] }[] = [
  {
    key: "purpose",
    label: "Any purpose",
    options: [...Object.entries(USE_CASES), ["unknown", "Not given"]],
  },
  {
    key: "channel",
    label: "Any channel",
    options: [...Object.entries(CHANNELS), ["unknown", "Not recorded"]],
  },
  { key: "due", label: "Any deadline", options: Object.entries(DUE_OPTIONS) },
];

export function InquiriesTable({
  inquiries,
  total,
  waiting,
  page,
  perPage,
  statusCounts,
}: {
  inquiries: InquiryRow[];
  total: number;
  /** All new inquiries that have waited too long, on every page. */
  waiting: number;
  page: number;
  perPage: number;
  statusCounts: Record<string, number>;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();

  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  const activeStatus = searchParams.get("status");
  const onlyWaiting = searchParams.get("waiting") === "1";
  const allCount = Object.values(statusCounts).reduce((sum, n) => sum + n, 0);
  const pageCount = Math.max(1, Math.ceil(total / perPage));

  function write(updates: Record<string, string | null>) {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (value === null || value === "") params.delete(key);
      else params.set(key, value);
    }
    if (!("page" in updates)) params.delete("page");
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  }

  function handleExport() {
    startTransition(async () => {
      const result = await exportInquiriesCsv(
        Object.fromEntries(searchParams.entries()),
      );
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      const blob = new Blob([result.data], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `corpomerch-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success("CSV downloaded");
    });
  }

  return (
    <Card>
      {waiting > 0 || onlyWaiting ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-warning-tint px-4 py-3">
          <Clock4 className="size-4 shrink-0 text-warning" aria-hidden />
          <p className="text-sm text-ink">
            {waiting === 1
              ? "1 new inquiry has waited more than one working day."
              : `${waiting} new inquiries have waited more than one working day.`}
          </p>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() =>
              write(
                onlyWaiting ? { waiting: null } : { waiting: "1", status: null },
              )
            }
          >
            {onlyWaiting ? "Show all" : "Show them"}
          </Button>
        </div>
      ) : null}

      <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            write({ q: query });
          }}
          className="relative flex-1"
        >
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint"
            aria-hidden
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference, name, company or phone…"
            aria-label="Search inquiries"
            className="pl-9"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                write({ q: null });
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-faint hover:text-ink"
              aria-label="Clear search"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </form>

        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={pending}
          onClick={handleExport}
        >
          <Download className="size-3.5" aria-hidden />
          Export CSV
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line px-4 py-2.5">
        {FILTERS.map(({ key, label, options }) => {
          const value = searchParams.get(key) ?? "";
          return (
            <select
              key={key}
              value={value}
              onChange={(e) => write({ [key]: e.target.value })}
              aria-label={label}
              className={cn(
                "h-9 max-w-full rounded-lg border bg-white px-2.5 text-xs font-medium text-ink",
                value ? "border-brand" : "border-line",
              )}
            >
              <option value="">{label}</option>
              {options.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          );
        })}
      </div>

      {/* Pipeline filter */}
      <div className="flex flex-wrap gap-1 border-b border-line px-4 py-2.5">
        <button
          type="button"
          onClick={() => write({ status: null })}
          className={cn(
            "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors",
            !activeStatus ? "bg-brand-tint text-brand" : "text-muted hover:text-ink",
          )}
        >
          All {allCount}
        </button>
        {PIPELINE.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => write({ status })}
            className={cn(
              "rounded-lg px-2.5 py-1 text-xs font-medium capitalize transition-colors",
              activeStatus === status
                ? "bg-brand-tint text-brand"
                : "text-muted hover:text-ink",
            )}
          >
            {status.toLowerCase()} {statusCounts[status] ?? 0}
          </button>
        ))}
      </div>

      {selected.size > 0 ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand-tint px-4 py-2.5">
          <span className="text-xs font-medium text-brand">
            {selected.size} selected — move to
          </span>
          {PIPELINE.map((status) => (
            <Button
              key={status}
              size="sm"
              variant="outline"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const result = await bulkUpdateInquiryStatus([...selected], status);
                  if (result.ok) {
                    toast.success(`Moved to ${status.toLowerCase()}`);
                    setSelected(new Set());
                    router.refresh();
                  } else toast.error(result.error);
                })
              }
              className="capitalize"
            >
              {status.toLowerCase()}
            </Button>
          ))}
        </div>
      ) : null}

      {inquiries.length === 0 ? (
        <div className="p-5">
          <EmptyState
            icon={<Inbox className="size-8" />}
            title="No inquiries here"
            description="They arrive the moment someone sends a brief from the website. If you have a filter on, try clearing it."
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-surface text-left">
                <th className="w-10 px-4 py-2.5">
                  <Checkbox
                    checked={selected.size === inquiries.length}
                    onCheckedChange={(checked) =>
                      setSelected(
                        checked ? new Set(inquiries.map((i) => i.id)) : new Set(),
                      )
                    }
                    aria-label="Select all on this page"
                  />
                </th>
                {["Reference", "Customer", "Request", "Needed by", "Estimate", "Status", "Received"].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-3 py-2.5 text-xs font-semibold uppercase tracking-[0.06em] text-muted"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {inquiries.map((inquiry) => (
                <tr
                  key={inquiry.id}
                  className={inquiry.overdue ? "bg-warning-tint" : "hover:bg-surface"}
                >
                  <td className="px-4 py-2.5">
                    <Checkbox
                      checked={selected.has(inquiry.id)}
                      onCheckedChange={() =>
                        setSelected((prev) => {
                          const next = new Set(prev);
                          if (next.has(inquiry.id)) next.delete(inquiry.id);
                          else next.add(inquiry.id);
                          return next;
                        })
                      }
                      aria-label={`Select ${inquiry.ref}`}
                    />
                  </td>
                  <td className="px-3 py-2.5">
                    <Link
                      href={`/inquiries/${inquiry.id}`}
                      className="font-mono text-xs font-medium text-ink hover:text-brand"
                    >
                      #{inquiry.ref}
                    </Link>
                    <p className="text-[11px] text-muted">
                      {[inquiry.source, inquiry.channel].filter(Boolean).join(", ")}
                    </p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p className="text-xs font-medium text-ink">
                      {inquiry.company || inquiry.name || "Anonymous"}
                    </p>
                    {inquiry.company && inquiry.name ? (
                      <p className="text-[11px] text-muted">{inquiry.name}</p>
                    ) : null}
                    {inquiry.phone ? (
                      <p className="text-[11px] tabular-nums text-faint">
                        {inquiry.phone}
                      </p>
                    ) : null}
                  </td>
                  <td className="max-w-xs px-3 py-2.5">
                    {inquiry.purpose ? (
                      <p className="text-xs font-medium text-ink">{inquiry.purpose}</p>
                    ) : null}
                    <p className="truncate text-xs text-muted" title={inquiry.summary}>
                      {inquiry.summary || "No items chosen"}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-xs text-ink">
                    {inquiry.neededBy
                      ? new Date(inquiry.neededBy).toLocaleDateString("en-GB", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          timeZone: "UTC",
                        })
                      : "—"}
                  </td>
                  <td className="px-3 py-2.5 text-xs font-medium tabular-nums text-ink">
                    {inquiry.totalEstimate ? formatBDT(inquiry.totalEstimate) : "—"}
                  </td>
                  <td className="px-3 py-2.5">
                    <Badge tone={STATUS_TONE[inquiry.status]}>
                      {inquiry.status.toLowerCase()}
                    </Badge>
                  </td>
                  <td className="px-3 py-2.5 text-[11px] text-faint">
                    {new Date(inquiry.createdAt).toLocaleString("en-GB", {
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {inquiry.overdue ? (
                      <p className="font-medium text-warning">Waiting too long</p>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pageCount > 1 ? (
        <div className="flex items-center justify-between border-t border-line px-4 py-3">
          <p className="text-xs text-muted">
            Page {page} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => write({ page: String(page - 1) })}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= pageCount}
              onClick={() => write({ page: String(page + 1) })}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
