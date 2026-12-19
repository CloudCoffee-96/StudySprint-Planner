import { useState } from "react";
import {
  Clock,
  Flame,
  Lightbulb,
  Target,
  TrendingDown,
  X,
} from "lucide-react";
import {
  formatHours,
  isWithinLast7Days,
  last7Days,
  neglectedSubjects,
  statsBySubject,
  weakestSubject,
  type Entry,
} from "@/lib/stats";
import { SubjectPieChart } from "@/components/StudyTools";

interface Props {
  entries: Entry[];
  goal: number;
  onSetGoal: (hours: number) => void;
}

export function Dashboard({ entries, goal, onSetGoal }: Props) {
  const [modalOpen, setModalOpen] = useState(false);
  const [goalInput, setGoalInput] = useState("");

  const weekMinutes = entries
    .filter((e) => isWithinLast7Days(e.date))
    .reduce((sum, e) => sum + e.minutes, 0);
  const goalMinutes = goal * 60;
  const progress = goal > 0 ? Math.min(weekMinutes / goalMinutes, 1) : 0;
  const remainingMinutes = Math.max(goalMinutes - weekMinutes, 0);
  const remainingHours = remainingMinutes / 60;
  const weakest = weakestSubject(entries);
  const neglected = neglectedSubjects(entries);
  const weekStats = statsBySubject(entries, last7Days().start);

  const totalMinutes = entries.reduce((sum, e) => sum + e.minutes, 0);
  const daysStudied = new Set(entries.map((e) => e.date)).size;
  const avgConfidence =
    entries.length > 0
      ? entries.reduce((sum, e) => sum + e.confidence, 0) / entries.length
      : 0;

  const saveGoal = () => {
    const n = Number(goalInput);
    if (!Number.isFinite(n) || n <= 0) return;
    onSetGoal(n);
    setModalOpen(false);
    setGoalInput("");
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="glass-panel rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5 text-emerald-600" /> Last 7 days
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {formatHours(weekMinutes)}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">total study time</p>
        </div>

        <div className="glass-panel rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Target className="h-3.5 w-3.5 text-sky-600" /> Avg. confidence
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {entries.length > 0 ? avgConfidence.toFixed(1) : "—"}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">across all sessions</p>
        </div>

        <div className="glass-panel rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <Flame className="h-3.5 w-3.5 text-amber-600" /> Days studied
          </div>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {daysStudied}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {formatHours(totalMinutes)} all time
          </p>
        </div>

        <div className="glass-panel rounded-2xl border p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
            <TrendingDown className="h-3.5 w-3.5 text-rose-600" /> Weakest subject
          </div>
          <p className="mt-1.5 truncate text-2xl font-bold text-slate-900 dark:text-slate-100">
            {weakest ? weakest.subject : "—"}
          </p>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            {weakest
              ? `${weakest.avgConfidence.toFixed(1)}/5 avg confidence`
              : "no sessions yet"}
          </p>
        </div>
      </div>

      <div className="glass-panel rounded-2xl border p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="section-heading flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <Target className="h-4 w-4 text-emerald-600" /> Weekly goal
          </h3>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
          >
            {goal > 0 ? `Goal: ${goal}h / week — change` : "Set a weekly goal"}
          </button>
        </div>

        {goal > 0 ? (
          <>
            <div className="mt-4 h-4 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  progress >= 1 ? "bg-emerald-600" : progress >= 0.5 ? "bg-emerald-500" : "bg-amber-500"
                }`}
                style={{ width: `${Math.max(progress * 100, 2)}%` }}
                role="progressbar"
                aria-valuenow={Math.round(progress * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
              />
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {formatHours(weekMinutes)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-900 dark:text-slate-100">{goal}h</span>{" "}
              this week —{" "}
              {progress >= 1 ? (
                <span className="font-medium text-emerald-600">Goal reached. Great work!</span>
              ) : (
                <span className="font-medium text-amber-600">
                  {remainingHours.toFixed(1)}h remaining
                </span>
              )}
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Set your weekly study-hours target to track progress here.
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl border p-5 shadow-sm">
          <h3 className="section-heading mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <Clock className="h-4 w-4 text-emerald-600" />
            Study time per subject (last 7 days)
          </h3>
          <SubjectPieChart stats={weekStats} />
        </div>

        <div className="glass-panel rounded-2xl border p-5 shadow-sm">
          <h3 className="section-heading mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
            <Lightbulb className="h-4 w-4 text-amber-500" /> Smart alerts
          </h3>
          <div className="space-y-3">
            {neglected.length === 0 && entries.length > 0 && (
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
                <Flame className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm text-emerald-800 dark:text-emerald-300">
                  You studied every tracked subject in the last couple of days. Keep the streak
                  going!
                </p>
              </div>
            )}
            {neglected.slice(0, 2).map((q) => (
              <div
                key={q.subject}
                className="flex items-start gap-3 rounded-xl bg-amber-50 p-3 dark:bg-amber-500/10"
              >
                <Flame className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <p className="text-sm text-amber-900 dark:text-amber-300">
                  You haven&apos;t studied <span className="font-semibold">{q.subject}</span> in{" "}
                  {q.days} {q.days === 1 ? "day" : "days"}. Time to revise it!
                </p>
              </div>
            ))}
            {weakest && (
              <div className="flex items-start gap-3 rounded-xl bg-sky-50 p-3 dark:bg-sky-500/10">
                <TrendingDown className="mt-0.5 h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />
                <p className="text-sm text-sky-900 dark:text-sky-300">
                  <span className="font-semibold">{weakest.subject}</span> is your weakest subject —
                  average confidence {weakest.avgConfidence.toFixed(1)}/5 (
                  {CONF_LABEL[Math.round(weakest.avgConfidence)] ?? "needs work"}). A short revision
                  session could help.
                </p>
              </div>
            )}
            {goal > 0 && remainingMinutes > 0 && (
              <div className="flex items-start gap-3 rounded-xl bg-rose-50 p-3 dark:bg-rose-500/10">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <p className="text-sm text-rose-900 dark:text-rose-300">
                  You&apos;re{" "}
                  <span className="font-semibold">{remainingHours.toFixed(1)} hours</span> short of
                  this week&apos;s {goal}h target.
                </p>
              </div>
            )}
            {goal > 0 && remainingMinutes === 0 && (
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-3 dark:bg-emerald-500/10">
                <Target className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <p className="text-sm text-emerald-800 dark:text-emerald-300">
                  Weekly target of {goal}h reached — {formatHours(weekMinutes)} logged in the last 7
                  days!
                </p>
              </div>
            )}
            {entries.length === 0 && (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Alerts appear here as you log sessions — neglected subjects, weekly shortfall and
                more.
              </p>
            )}
          </div>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Set weekly goal"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="glass-panel w-full max-w-sm rounded-2xl border p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h4 className="section-heading text-lg font-bold text-slate-900 dark:text-slate-100">
                Weekly study goal (hours)
              </h4>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <input
              type="number"
              min={1}
              step={1}
              defaultValue={goal > 0 ? goal : ""}
              onChange={(e) => setGoalInput(e.target.value)}
              placeholder="e.g. 10"
              className="glass-input w-full rounded-xl border px-3 py-2.5 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/40 dark:text-slate-100 [color-scheme:light] dark:[color-scheme:dark]"
            />
            <button
              type="button"
              onClick={saveGoal}
              className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Save goal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const CONF_LABEL: Record<number, string> = {
  1: "Very weak",
  2: "Weak",
  3: "Okay",
  4: "Good",
  5: "Strong",
};
