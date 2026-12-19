import { useMemo, useState } from "react";
import {
  HistoryIcon,
  Pencil,
  Search,
  SlidersHorizontal,
  Trash2,
  ClipboardList,
  X,
} from "lucide-react";
import { formatHours, type Entry } from "@/lib/stats";

export interface Filters {
  subject: string;
  from: string;
  to: string;
  search: string;
  sortDir: "newest" | "oldest";
}

const defaultFilters: Filters = {
  subject: "all",
  from: "",
  to: "",
  search: "",
  sortDir: "newest",
};

const CONFIDENCE_LABELS: Record<number, string> = {
  1: "Very weak",
  2: "Weak",
  3: "Okay",
  4: "Good",
  5: "Strong",
};

interface Props {
  entries: Entry[];
  subjects: string[];
  onDelete: (id: string) => void;
  onEdit: (entry: Entry) => void;
  filters: Filters;
  setFilters: (f: Filters) => void;
}

function filterEntries(entries: Entry[], f: Filters): Entry[] {
  const q = f.search.trim().toLowerCase();
  return entries
    .filter((e) => (f.subject === "all" ? true : e.subject === f.subject))
    .filter((e) => (f.from ? e.date >= f.from : true))
    .filter((e) => (f.to ? e.date <= f.to : true))
    .filter((e) =>
      q ? e.subject.toLowerCase().includes(q) || e.topic.toLowerCase().includes(q) : true,
    )
    .sort((a, b) =>
      a.date !== b.date
        ? f.sortDir === "oldest"
          ? a.date.localeCompare(b.date)
          : b.date.localeCompare(a.date)
        : f.sortDir === "oldest"
          ? 1
          : -1,
    );
}

export function History({ entries, subjects, onDelete, onEdit, filters, setFilters }: Props) {
  const [showFilters, setShowFilters] = useState(false);
  const visible = filterEntries(entries, filters);
  const visibleMinutes = visible.reduce((sum, e) => sum + e.minutes, 0);
  const hasActiveFilters =
    filters.subject !== "all" ||
    filters.from !== "" ||
    filters.to !== "" ||
    filters.search.trim() !== "";

  const update = (patch: Partial<Filters>) => setFilters({ ...filters, ...patch });

  const inputClass =
    "glass-input w-full rounded-lg border px-2 py-2 text-sm outline-none focus:border-emerald-500 dark:text-slate-100";

  return (
    <section className="glass-panel rounded-2xl border p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-heading flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
          <HistoryIcon className="h-4 w-4 text-emerald-600" />
          Saved history
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {visible.length} {visible.length === 1 ? "record" : "records"} ·{" "}
            {formatHours(visibleMinutes)}
          </span>
        </h2>
        <button
          type="button"
          onClick={() => setShowFilters((v) => !v)}
          className="flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" /> Filter & search
        </button>
      </div>

      {showFilters && (
        <div className="glass-input mb-4 rounded-xl border p-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <label htmlFor="search" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  id="search"
                  type="text"
                  placeholder="Subject or topic..."
                  value={filters.search}
                  onChange={(e) => update({ search: e.target.value })}
                  className="glass-input w-full rounded-lg border py-2 pl-8 pr-2 text-sm outline-none focus:border-emerald-500 dark:text-slate-100"
                />
              </div>
            </div>
            <div>
              <label htmlFor="fsubject" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                Subject
              </label>
              <select
                id="fsubject"
                value={filters.subject}
                onChange={(e) => update({ subject: e.target.value })}
                className={inputClass}
              >
                <option value="all">All subjects</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ffrom" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                From
              </label>
              <input
                id="ffrom"
                type="date"
                value={filters.from}
                onChange={(e) => update({ from: e.target.value })}
                className={`${inputClass} [color-scheme:light] dark:[color-scheme:dark]`}
              />
            </div>
            <div>
              <label htmlFor="fto" className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400">
                To
              </label>
              <input
                id="fto"
                type="date"
                value={filters.to}
                onChange={(e) => update({ to: e.target.value })}
                className={`${inputClass} [color-scheme:light] dark:[color-scheme:dark]`}
              />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <label htmlFor="sort" className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Sort
              </label>
              <select
                id="sort"
                value={filters.sortDir}
                onChange={(e) => update({ sortDir: e.target.value as Filters["sortDir"] })}
                className="glass-input rounded-lg border px-2 py-1.5 text-xs outline-none focus:border-emerald-500 dark:text-slate-100"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
              </select>
            </div>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() =>
                  setFilters({ subject: "all", from: "", to: "", search: "", sortDir: filters.sortDir })
                }
                className="flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 dark:text-rose-400 dark:hover:text-rose-300"
              >
                <X className="h-3 w-3" /> Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 py-10 text-center dark:border-slate-700">
          <ClipboardList className="h-8 w-8 text-slate-300 dark:text-slate-600" />
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {entries.length === 0
              ? "No sessions saved yet. Log your first one above!"
              : "No records match your filters."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-slate-800">
          {visible.map((e) => (
            <li
              key={e.id}
              className="flex flex-wrap items-center gap-3 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-sm font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400">
                {e.confidence}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {e.subject}
                  {e.topic && (
                    <span className="font-normal text-slate-500 dark:text-slate-400">
                      {" "}
                      · {e.topic}
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {e.date} · {formatHours(e.minutes)} · confidence {e.confidence} (
                  {CONFIDENCE_LABELS[e.confidence]})
                </p>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  aria-label={`Edit ${e.subject} on ${e.date}`}
                  onClick={() => onEdit(e)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${e.subject} on ${e.date}`}
                  onClick={() => {
                    if (window.confirm(`Delete this ${e.subject} session?`)) onDelete(e.id);
                  }}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
