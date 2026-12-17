"use client";

import { useCallback, useEffect, useState } from "react";
import AdminPageHeader from "@/components/admin/AdminPageHeader";
import AdminTable, {
  AdminTableColumn,
} from "@/components/admin/AdminTable";
import { api } from "@/lib/api/client";

type Campaign = {
  id: string;
  subject: string;
  body: string;
  status: "draft" | "sending" | "sent" | "failed";
  recipients: number;
  singleSends: number;
  sentAt: string | null;
  author: string | null;
  createdAt: string | null;
};

const statusClasses: Record<Campaign["status"], string> = {
  draft: "bg-gray-100 text-gray-600",
  sending: "bg-amber-50 text-amber-600",
  sent: "bg-emerald-50 text-emerald-600",
  failed: "bg-red-50 text-red-600",
};

const statusLabels: Record<Campaign["status"], string> = {
  draft: "Draft",
  sending: "Sending",
  sent: "Sent",
  failed: "Failed",
};

const inputClass =
  "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-[13px] text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-primary";

export default function NewsletterPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [audience, setAudience] = useState(0);
  const [loading, setLoading] = useState(true);

  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [draftId, setDraftId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [testEmail, setTestEmail] = useState("");
  const [testing, setTesting] = useState(false);
  const [confirmSend, setConfirmSend] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Campaign | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [sending, setSending] = useState(false);

  const [toast, setToast] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await api<{
        data: Campaign[];
        meta: { audience: number };
      }>("/admin/campaigns");

      if (signal?.aborted) return;

      setCampaigns(res.data);
      setAudience(res.meta?.audience ?? 0);
    } catch {
      if (!signal?.aborted) setCampaigns([]);
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal);
    return () => controller.abort();
  }, [load]);

  /*
   * The send happens on a queue, so the row sits at "Sending" until the
   * worker finishes. Without this the screen kept showing that state
   * long after the mail had gone, and looked stuck.
   */
  const sendingNow = campaigns.some((c) => c.status === "sending");

  useEffect(() => {
    if (!sendingNow) return;

    const t = setInterval(() => load(), 4000);
    return () => clearInterval(t);
  }, [sendingNow, load]);

  function message(err: unknown, fallback: string) {
    return err instanceof Error && err.message ? err.message : fallback;
  }

  /** Saves the draft and returns its id, so test and send can rely on one. */
  async function ensureDraft(): Promise<string | null> {
    if (!subject.trim() || !body.trim()) {
      setToast({ kind: "error", text: "Write a subject and a message first." });
      return null;
    }

    setSaving(true);
    try {
      const payload = { subject: subject.trim(), body: body.trim() };

      const res = draftId
        ? await api<{ data: Campaign }>(`/admin/campaigns/${draftId}`, {
            method: "PUT",
            body: payload,
          })
        : await api<{ data: Campaign }>("/admin/campaigns", {
            method: "POST",
            body: payload,
          });

      setDraftId(res.data.id);
      await load();
      return res.data.id;
    } catch (err) {
      setToast({ kind: "error", text: message(err, "Could not save the draft.") });
      return null;
    } finally {
      setSaving(false);
    }
  }

  async function saveDraft() {
    const id = await ensureDraft();
    if (id) setToast({ kind: "success", text: "Draft saved." });
  }

  async function sendTest() {
    if (!testEmail.trim()) {
      setToast({ kind: "error", text: "Enter an address to send the test to." });
      return;
    }

    const id = await ensureDraft();
    if (!id) return;

    setTesting(true);
    try {
      const res = await api<{ message: string }>(
        `/admin/campaigns/${id}/test`,
        { method: "POST", body: { email: testEmail.trim() } },
      );
      setToast({ kind: "success", text: res.message });
    } catch (err) {
      setToast({ kind: "error", text: message(err, "Could not send the test.") });
    } finally {
      setTesting(false);
    }
  }

  async function sendToAll() {
    const id = draftId ?? (await ensureDraft());
    if (!id) return;

    setSending(true);
    try {
      const res = await api<{ message: string }>(
        `/admin/campaigns/${id}/send`,
        { method: "POST" },
      );

      setToast({ kind: "success", text: res.message });
      setConfirmSend(false);
      setSubject("");
      setBody("");
      setDraftId(null);
      await load();
    } catch (err) {
      setToast({ kind: "error", text: message(err, "Could not send.") });
    } finally {
      setSending(false);
    }
  }

  async function deleteDraft(c: Campaign) {
    setDeleting(true);
    try {
      await api(`/admin/campaigns/${c.id}`, { method: "DELETE" });

      // Clear the editor too if this was the draft open in it.
      if (draftId === c.id) {
        setDraftId(null);
        setSubject("");
        setBody("");
      }

      setConfirmDelete(null);
      await load();
      setToast({ kind: "success", text: "Draft deleted." });
    } catch (err) {
      setToast({ kind: "error", text: message(err, "Could not delete it.") });
    } finally {
      setDeleting(false);
    }
  }

  function editDraft(c: Campaign) {
    setDraftId(c.id);
    setSubject(c.subject);
    setBody(c.body);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const columns: AdminTableColumn<Campaign>[] = [
    {
      key: "subject",
      label: "Subject",
      render: (c) => (
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-semibold text-gray-900">
            {c.subject}
          </p>
          <p className="mt-0.5 truncate text-[11px] text-gray-400">
            {c.body.slice(0, 70)}
            {c.body.length > 70 ? "..." : ""}
          </p>
        </div>
      ),
    },
    {
      key: "status",
      label: "Status",
      width: "130px",
      render: (c) => {
        /* A draft that has been sent to individual addresses is not
           untouched, and showing it as "Draft" read as though nothing
           had gone out. */
        const singleOnly = c.status === "draft" && c.singleSends > 0;

        return (
          <span
            className={[
              "inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold",
              singleOnly
                ? "bg-blue-50 text-blue-600"
                : statusClasses[c.status],
            ].join(" ")}
          >
            {singleOnly ? "Not sent to list" : statusLabels[c.status]}
          </span>
        );
      },
    },
    {
      key: "recipients",
      label: "Sent to",
      width: "150px",
      render: (c) => {
        if (c.status === "sent") {
          return (
            <span className="text-[12px] text-gray-600">
              {c.recipients.toLocaleString()}{" "}
              {c.recipients === 1 ? "subscriber" : "subscribers"}
            </span>
          );
        }

        if (c.singleSends > 0) {
          return (
            <span className="text-[12px] text-gray-600">
              {c.singleSends} single{" "}
              {c.singleSends === 1 ? "send" : "sends"}
            </span>
          );
        }

        return <span className="text-[12px] text-gray-400">—</span>;
      },
    },
    {
      key: "sentAt",
      label: "Date",
      width: "170px",
      render: (c) => (
        <span className="text-[12px] text-gray-500">
          {c.sentAt ?? c.createdAt ?? "—"}
        </span>
      ),
    },
    {
      key: "actions",
      label: "",
      width: "140px",
      align: "right",
      render: (c) =>
        /* Only a draft: a sent newsletter is the record of what people
           received, so it is neither editable nor removable. */
        c.status === "draft" ? (
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => editDraft(c)}
              className="text-[11.5px] font-semibold text-primary transition-colors hover:underline"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(c)}
              className="text-[11.5px] font-semibold text-red-600 transition-colors hover:underline"
            >
              Delete
            </button>
          </div>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Newsletter"
        description="Write a newsletter and send it to everyone on the subscriber list."
        breadcrumbs={[{ label: "Newsletter" }]}
      />

      <section className="rounded-lg border border-gray-200 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[14px] font-bold text-gray-900">
            {draftId ? "Edit draft" : "Write a newsletter"}
          </h2>
          <span className="text-[12px] text-gray-500">
            {audience.toLocaleString()}{" "}
            {audience === 1 ? "subscriber" : "subscribers"} on the list
          </span>
        </div>

        <div className="mt-4 space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="subject"
              className="text-[12px] font-semibold text-gray-700"
            >
              Subject
            </label>
            <input
              id="subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={200}
              placeholder="Five new properties in Lahore this week"
              className={inputClass}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="body"
              className="text-[12px] font-semibold text-gray-700"
            >
              Message
            </label>
            <textarea
              id="body"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              rows={9}
              maxLength={20000}
              placeholder="Write what you want to tell your subscribers..."
              className={`${inputClass} resize-y`}
            />
            <p className="text-[11px] text-gray-400">
              An unsubscribe link is added to every newsletter automatically.
            </p>
          </div>

          {/*
            One address, for two jobs: checking the newsletter before it
            goes out, and sending it to a single person. It was labelled
            as a test only, so the second use was not apparent.
          */}
          <div className="rounded-md border border-gray-200 bg-gray-50 p-4">
            <p className="text-[12px] font-semibold text-gray-700">
              Send to one address
            </p>
            <p className="mt-1 text-[11px] text-gray-500">
              Use this to check the newsletter yourself before sending it
              to everyone, or to send it to a single person. It does not
              go to the subscriber list.
            </p>

            <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="name@gmail.com"
                className={`${inputClass} sm:flex-1`}
              />
              <button
                type="button"
                onClick={sendTest}
                disabled={testing || saving}
                className="h-[42px] shrink-0 rounded-md border border-gray-300 bg-white px-4 text-[12px] font-semibold text-gray-700 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
              >
                {testing ? "Sending..." : "Send"}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={() => setConfirmSend(true)}
              disabled={sending || saving || audience === 0}
              className="inline-flex h-10 items-center rounded-md bg-primary px-5 text-[12.5px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              Send to all subscribers
            </button>

            <button
              type="button"
              onClick={saveDraft}
              disabled={saving}
              className="inline-flex h-10 items-center rounded-md border border-gray-300 bg-white px-4 text-[12.5px] font-semibold text-gray-700 transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save draft"}
            </button>

            {draftId && (
              <button
                type="button"
                onClick={() => {
                  setDraftId(null);
                  setSubject("");
                  setBody("");
                }}
                className="text-[12px] font-semibold text-gray-500 transition-colors hover:text-gray-700"
              >
                Start a new one
              </button>
            )}

            {audience === 0 && (
              <span className="text-[11.5px] text-gray-400">
                Nobody has subscribed yet.
              </span>
            )}
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-[14px] font-bold text-gray-900">
          Previous newsletters
        </h2>

        <AdminTable
          columns={columns}
          data={campaigns}
          rowKey={(c) => c.id}
          loading={loading}
          emptyMessage="No newsletters yet."
        />
      </section>

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-[15px] font-bold text-gray-900">
              Delete this draft?
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-gray-600">
              &ldquo;{confirmDelete.subject}&rdquo; will be removed. It has
              not gone to the subscriber list.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="rounded-md border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => deleteDraft(confirmDelete)}
                className="rounded-md bg-red-600 px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-red-700 disabled:opacity-50"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmSend && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-lg bg-white p-5 shadow-xl">
            <h2 className="text-[15px] font-bold text-gray-900">
              Send to {audience.toLocaleString()}{" "}
              {audience === 1 ? "subscriber" : "subscribers"}?
            </h2>
            <p className="mt-2 text-[12.5px] leading-relaxed text-gray-600">
              This cannot be undone. Once it goes out there is no way to
              recall it, so send yourself a test first if you have not.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmSend(false)}
                className="rounded-md border border-gray-200 px-4 py-2 text-[12px] font-semibold text-gray-600 transition-colors hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={sendToAll}
                disabled={sending}
                className="rounded-md bg-primary px-4 py-2 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {sending ? "Sending..." : "Send it"}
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
