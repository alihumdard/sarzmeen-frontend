"use client";

import { useEffect, useState } from "react";
import {
  createVideoCategory,
  deleteVideoCategory,
  listVideoCategories,
  renameVideoCategory,
  type AdminVideoCategory,
} from "@/lib/api/videos";

/**
 * The site's own video categories.
 *
 * Collapsed by default: most visits here are to add or review a video,
 * not to reorganise, and an open panel pushes the videos below the fold.
 *
 * An agency's groupings are theirs and are managed from their own
 * section — a guide filed under one would appear to belong to them.
 */
export default function VideoCategoriesPanel() {
  const [categories, setCategories] = useState<AdminVideoCategory[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  /* Which chip has its menu open; only ever one. */
  const [menuId, setMenuId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    listVideoCategories()
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch(() => {
        /* The panel simply shows none; the page still works. */
      });

    return () => {
      active = false;
    };
  }, []);

  /* A click anywhere else closes an open chip menu, the way a menu
     is expected to behave. */
  useEffect(() => {
    if (!menuId) return;
    const close = () => setMenuId(null);
    window.addEventListener("click", close);
    return () => window.removeEventListener("click", close);
  }, [menuId]);

  const fail = (err: unknown, fallback: string) => {
    const e = err as Error & { errors?: Record<string, string[]> };
    setError(Object.values(e.errors ?? {}).flat()[0] || e.message || fallback);
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const name = draft.trim();
    if (!name || busy) return;

    setBusy(true);
    setError(null);

    try {
      const res = await createVideoCategory(name);
      setCategories([...categories, res.data]);
      setDraft("");
    } catch (err) {
      fail(err, "Could not add that category.");
    } finally {
      setBusy(false);
    }
  };

  const rename = async (id: string) => {
    const name = editingName.trim();
    if (!name) {
      setEditingId(null);
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const res = await renameVideoCategory(id, name);
      setCategories(categories.map((c) => (c.id === id ? res.data : c)));
      setEditingId(null);
    } catch (err) {
      fail(err, "Could not rename that category.");
    } finally {
      setBusy(false);
    }
  };

  const remove = async (category: AdminVideoCategory) => {
    setBusy(true);
    setError(null);

    try {
      await deleteVideoCategory(category.id);
      setCategories(categories.filter((c) => c.id !== category.id));
    } catch (err) {
      fail(err, "Could not remove that category.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="rounded-lg border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 px-5 py-3.5 text-left"
      >
        <span className="text-[13px] font-semibold text-gray-800">
          Categories
          <span className="ml-2 text-[11.5px] font-normal text-gray-400">
            {categories.length === 0
              ? "none yet"
              : categories.length === 1
                ? "1 category"
                : `${categories.length} categories`}
          </span>
        </span>
        <span className="text-[11.5px] font-semibold text-primary">
          {open ? "Hide" : "Manage"}
        </span>
      </button>

      {open && (
        <div className="border-t border-gray-100 px-5 py-4">
          <p className="text-[12px] text-gray-500">
            Your own groupings, shown under &ldquo;SarzameenX&rdquo; on the
            public page. Removing one keeps its videos.
          </p>

          {error && (
            <p className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[12px] text-red-700">
              {error}
            </p>
          )}

          <form onSubmit={add} className="mt-3 flex flex-wrap items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={80}
              placeholder="e.g. How-to Guides"
              className="h-9 min-w-0 flex-1 rounded-md border border-gray-200 px-3 text-[12.5px] outline-none focus:border-primary"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="h-9 shrink-0 rounded-md bg-primary px-4 text-[12px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              Add
            </button>
          </form>
          {categories.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {categories.map((category) => (
                <li key={category.id} className="relative">
                  {editingId === category.id ? (
                    <input
                      autoFocus
                      value={editingName}
                      onChange={(e) => setEditingName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void rename(category.id);
                        }
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      onBlur={() => void rename(category.id)}
                      maxLength={80}
                      size={Math.max(editingName.length, 8)}
                      className="h-8 rounded-full border border-primary px-3 text-[12.5px] outline-none"
                    />
                  ) : (
                    <div className="flex h-8 items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 pl-3 pr-1.5">
                      <span className="max-w-[180px] truncate text-[12.5px] text-gray-800">
                        {category.name}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        {category.videoCount}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setMenuId(menuId === category.id ? null : category.id);
                        }}
                        aria-label={`Options for ${category.name}`}
                        className="flex h-6 w-6 items-center justify-center rounded-full text-[13px] leading-none text-gray-400 hover:bg-gray-200 hover:text-gray-700"
                      >
                        &#8943;
                      </button>
                    </div>
                  )}

                  {menuId === category.id && editingId !== category.id && (
                    <div className="absolute left-0 top-9 z-20 w-36 overflow-hidden rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(category.id);
                          setEditingName(category.name);
                          setMenuId(null);
                        }}
                        className="block w-full px-3 py-1.5 text-left text-[12px] text-gray-700 hover:bg-gray-50"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMenuId(null);
                          void remove(category);
                        }}
                        disabled={busy}
                        className="block w-full px-3 py-1.5 text-left text-[12px] text-red-600 hover:bg-red-50 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

        </div>
      )}
    </section>
  );
}
