"use client";

import { useCallback, useEffect, useState } from "react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminFilterBar from "@/components/admin/AdminFilterBar";
import AdminTable, {
  AdminTableColumn,
} from "@/components/admin/AdminTable";
import AdminPagination from "@/components/admin/AdminPagination";
import { api } from "@/lib/api/client";

type Subscriber = {
  id: string;
  email: string;
  source: string;
  subscribed: boolean;
  unsubscribedAt: string | null;
  createdAt: string | null;
};

/*
 * Which form the address came from. The sign-up sits in three places and
 * the difference matters when deciding where to put the next one.
 */
const sourceLabels: Record<string, string> = {
  website: "Website",
  footer: "Footer",
  strip: "Homepage strip",
  blog: "Blog",
};

const sourceClasses: Record<string, string> = {
  website: "bg-blue-50 text-blue-600",
  footer: "bg-violet-50 text-violet-600",
  strip: "bg-emerald-50 text-emerald-600",
  blog: "bg-amber-50 text-amber-600",
};

const itemsPerPage = 12;

export default function SubscribersPage() {
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [includeRemoved, setIncludeRemoved] = useState(false);
  const [page, setPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [activeCount, setActiveCount] = useState(0);
  const [confirmRemove, setConfirmRemove] = useState<Subscriber | null>(null);
  const [removing, setRemoving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [toast, setToast] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  // Debounce so each keystroke does not fire a request.
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const fetchSubscribers = useCallback(
    async (signal?: AbortSignal) => {
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("per_page", String(itemsPerPage));
        if (debouncedSearch.trim()) params.set("q", debouncedSearch.trim());
        if (includeRemoved) params.set("include_unsubscribed", "1");

        const res = await api<{
          data: Subscriber[];
          meta: {
            total: number;
            lastPage: number;
            active: number;
          };
        }>(`/admin/subscribers?${params.toString()}`);

        if (signal?.aborted) return;

        setSubscribers(res.data);
        setTotalItems(res.meta?.total ?? 0);
        setTotalPages(Math.max(1, res.meta?.lastPage ?? 1));
        setActiveCount(res.meta?.active ?? 0);
      } catch {
        if (signal?.aborted) return;
        setSubscribers([]);
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [page, debouncedSearch, includeRemoved],
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchSubscribers(controller.signal);
    return () => controller.abort();
  }, [fetchSubscribers, reloadKey]);

  async function removeSubscriber(subscriber: Subscriber) {
    setRemoving(true);
    try {
      await api(`/admin/subscribers/${subscriber.id}`, { method: "DELETE" });
      setConfirmRemove(null);
      setReloadKey((k) => k + 1);
      setToast({ kind: "success", text: "Removed from the list." });
    } catch {
      setToast({ kind: "error", text: "Could not remove that address." });
    } finally {
      setRemoving(false);
    }
  }

  const columns: AdminTableColumn<Subscriber>[] = [
    {
      key: "email",
      label: "Email Address",
      render: (item) => (
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold text-gray-900">
            {item.email}
          </p>
          {!item.subscribed && (
            <p className="mt-0.5 text-[11px] text-gray-400">
              Removed {item.unsubscribedAt ?? ""}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "source",
      label: "Signed Up From",
      width: "170px",
      render: (item) => (
        <span
          className={[
            "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
            sourceClasses[item.source] ?? "bg-gray-100 text-gray-600",
          ].join(" ")}
        >
          {sourceLabels[item.source] ?? item.source}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: "120px",
      render: (item) =>
        item.subscribed ? (
          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-600">
            Subscribed
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-gray-100 px-2.5 py-1 text-[11px] font-semibold text-gray-500">
            Removed
          </span>
        ),
    },
    {
      key: "createdAt",
      label: "Date",
      width: "120px",
      render: (item) => (
        <span className="text-[12px] text-gray-500">
          {item.createdAt ?? "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      width: "100px",
      align: "right",
      render: (item) =>
        item.subscribed ? (
          <button
            type="button"
            onClick={() => setConfirmRemove(item)}
            className="text-[11.5px] font-semibold text-red-600 transition-colors hover:underline"
          >
            Remove
          </button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Newsletter Subscribers"
        description="Everyone who signed up through the footer, the homepage strip or the blog."
        breadcrumbs={[{ label: "Subscribers" }]}
        action={
          <button
            type="button"
            onClick={() => exportSubscribers(subscribers)}
            disabled={subscribers.length === 0}
            className="inline-flex h-9 items-center gap-2 rounded-md border border-gray-200 bg-white px-4 text-[11px] font-semibold text-gray-700 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
          >
            Export CSV
          </button>
        }
      />

      <section className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <SummaryCard label="On the list" value={activeCount} />
        <SummaryCard
          label={includeRemoved ? "Shown here" : "Matching filter"}
          value={totalItems}
        />
        <SummaryCard
          label="This page"
          value={subscribers.length}
          className="col-span-2 sm:col-span-1"
        />
      </section>

      <AdminFilterBar
        searchPlaceholder="Search by email address..."
        searchValue={search}
        onSearchChange={setSearch}
        onReset={() => {
          setSearch("");
          setIncludeRemoved(false);
          setPage(1);
        }}
        moreFilters={
          <label className="inline-flex cursor-pointer items-center gap-2 text-[11.5px] font-semibold text-gray-600">
            <input
              type="checkbox"
              checked={includeRemoved}
              onChange={(e) => {
                setIncludeRemoved(e.target.checked);
                setPage(1);
              }}
              className="h-3.5 w-3.5 accent-[var(--color-primary)]"
            />
            Show removed addresses
          </label>
        }
      />

      <div className="overflow-hidden rounded-lg">
        <AdminTable
          columns={columns}
          data={subscribers}
          rowKey={(item) => item.id}
          loading={loading}
          emptyMessage={
            debouncedSearch
              ? "No address matches that search."
              : "Nobody has signed up yet."
          }
        />

        <AdminPagination
          currentPage={page}
          totalPages={totalPages}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setPage}
        />
      </div>

      {confirmRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-[15px] font-bold text-gray-900">
              Remove this address?
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-gray-600">
              {confirmRemove.email} will stop receiving the newsletter. The
              record is kept so a later sign-up does not quietly undo this.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRemove(null)}
                className="rounded-md border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={() => removeSubscriber(confirmRemove)}
                className="rounded-md bg-red-600 px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {removing ? "Removing..." : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/*
        A dialog rather than a strip along an edge. Sending mail is not a
        background detail: as a toast it either covered the heading or ran
        off the screen, and it disappeared before it had been read.
      */}
      {toast && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setToast(null)}
        >
          <div
            role="alertdialog"
            aria-live="assertive"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-7 text-center shadow-[0_24px_60px_rgba(15,23,42,0.3)]"
          >
            {/* Two rings around a solid disc, so the mark carries the
                dialog instead of floating in a pale circle. */}
            <span className="relative mx-auto flex h-20 w-20 items-center justify-center">
              <span
                className={[
                  "absolute inset-0 rounded-full",
                  toast.kind === "success" ? "bg-emerald-50" : "bg-red-50",
                ].join(" ")}
              />
              <span
                className={[
                  "absolute inset-[9px] rounded-full",
                  toast.kind === "success" ? "bg-emerald-100" : "bg-red-100",
                ].join(" ")}
              />
              <span
                className={[
                  "relative flex h-11 w-11 items-center justify-center rounded-full text-white shadow-sm",
                  toast.kind === "success" ? "bg-emerald-600" : "bg-red-600",
                ].join(" ")}
              >
                {toast.kind === "success" ? (
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                    <path
                      d="m5 13 4 4L19 7"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                    <path
                      d="M12 7v6m0 3.5h.01"
                      stroke="currentColor"
                      strokeWidth="2.75"
                      strokeLinecap="round"
                    />
                  </svg>
                )}
              </span>
            </span>

            <p className="mt-5 text-[15px] font-semibold leading-relaxed text-gray-900">
              {toast.text}
            </p>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-5 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-90"
            >
              OK
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
  className = "",
}: {
  label: string;
  value: number;
  className?: string;
}) {
  return (
    <div
      className={[
        "rounded-lg border border-gray-200 bg-white p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)]",
        className,
      ].join(" ")}
    >
      <p className="truncate text-[11px] text-gray-500">{label}</p>
      <p className="mt-1 text-[19px] font-bold leading-none text-gray-900">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

/* Exports what is on screen, which is what the filters asked for. */
function exportSubscribers(data: Subscriber[]) {
  const headers = ["Email", "Source", "Status", "Date", "Removed On"];

  const rows = data.map((s) => [
    s.email,
    sourceLabels[s.source] ?? s.source,
    s.subscribed ? "Subscribed" : "Removed",
    s.createdAt ?? "",
    s.unsubscribedAt ?? "",
  ]);

  const csv = [headers, ...rows]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","),
    )
    .join("\n");

  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "subscribers.csv";
  link.click();

  URL.revokeObjectURL(url);
}
