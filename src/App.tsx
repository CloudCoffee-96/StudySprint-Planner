import { useMemo, useState } from "react";
import { GraduationCap, Moon, Sun } from "lucide-react";
import { SessionForm } from "@/components/SessionForm";
import { Dashboard } from "@/components/Dashboard";
import { History, type Filters } from "@/components/History";
import { ExamCountdown, FocusTimer } from "@/components/StudyTools";
import { AICoach } from "@/components/AICoach";
import { useEntries, useGoal } from "@/lib/storage";
import { useTheme } from "@/lib/theme";
import type { Entry } from "@/lib/stats";

export function App() {
  const { entries, addEntry, updateEntry, deleteEntry } = useEntries();
  const { goal, setWeeklyHours } = useGoal();
  const [editing, setEditing] = useState<Entry | null>(null);
  const [filters, setFilters] = useState<Filters>({
    subject: "all",
    from: "",
    to: "",
    search: "",
    sortDir: "newest",
  });

  const subjects = useMemo(
    () => Array.from(new Set(entries.map((e) => e.subject))).sort((a, b) => a.localeCompare(b)),
    [entries],
  );

  const handleSave = (entry: Omit<Entry, "id">) => {
    if (editing) {
      updateEntry(editing.id, entry);
      setEditing(null);
    } else {
      addEntry(entry);
    }
  };

  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen bg-transparent text-slate-900 dark:text-slate-100">
      <header className="glass-panel sticky top-0 z-40 border-b backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-sky-700 text-white shadow-lg shadow-emerald-900/20">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h1 className="brand-title text-3xl font-black leading-tight sm:text-4xl">
              StudySprint
            </h1>
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Smart study planner — log, track, improve
            </p>
          </div>
          <button
            type="button"
            onClick={toggle}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="glass-input flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border text-slate-600 transition hover:border-amber-500 hover:text-amber-600 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
          >
            {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-4 px-4 py-6">
        <SessionForm editing={editing} onSave={handleSave} onCancelEdit={() => setEditing(null)} />
        <Dashboard entries={entries} goal={goal.weeklyHours} onSetGoal={setWeeklyHours} />
        <History
          entries={entries}
          subjects={subjects}
          onDelete={deleteEntry}
          onEdit={setEditing}
          filters={filters}
          setFilters={setFilters}
        />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ExamCountdown />
          <FocusTimer />
        </div>
      </main>

      <AICoach entries={entries} goal={goal.weeklyHours} />

      <footer className="mx-auto max-w-5xl px-4 pb-8 pt-2 text-center text-xs text-slate-400">
        Your sessions are saved in this browser only — no account needed.
      </footer>
    </div>
  );
}
