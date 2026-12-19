import { useEffect, useRef, useState } from "react";
import { AlarmClock, Play, Pause, RotateCcw, CalendarClock, Trash2, Plus } from "lucide-react";
import { todayStr, type Entry } from "@/lib/stats";

const SLICE_COLORS = ["#10b981", "#0ea5e9", "#f59e0b", "#f43f5e", "#14b8a6", "#94a3b8"];

interface PieSlice {
  subject: string;
  minutes: number;
  color: string;
  pct: number;
}

function buildSlices(stats: { subject: string; minutes: number }[]): PieSlice[] {
  const total = stats.reduce((s, x) => s + x.minutes, 0);
  return stats.map((s, i) => ({
    subject: s.subject,
    minutes: s.minutes,
    color: SLICE_COLORS[i % SLICE_COLORS.length],
    pct: total > 0 ? (s.minutes / total) * 100 : 0,
  }));
}

function arcPath(cx: number, cy: number, r: number, startFrac: number, endFrac: number): string {
  const a0 = startFrac * 2 * Math.PI - Math.PI / 2;
  const a1 = endFrac * 2 * Math.PI - Math.PI / 2;
  const x0 = cx + r * Math.cos(a0);
  const y0 = cy + r * Math.sin(a0);
  const x1 = cx + r * Math.cos(a1);
  const y1 = cy + r * Math.sin(a1);
  const large = endFrac - startFrac > 0.5 ? 1 : 0;
  return `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1} Z`;
}

interface PieChartProps {
  stats: { subject: string; minutes: number }[];
}

export function SubjectPieChart({ stats }: PieChartProps extends never ? never : PieChartProps) {
  if (stats.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
        Log a few sessions to see how your study time is split across subjects.
      </p>
    );
  }
  const slices = buildSlices(stats);
  const total = slices.reduce((s, x) => s + x.minutes, 0);
  let acc = 0;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-center">
      <svg
        viewBox="0 0 120 120"
        className="h-48 w-48 shrink-0 drop-shadow-sm"
        role="img"
        aria-label="Study time split per subject, last 7 days"
      >
        {slices.map((s) => {
          const start = acc;
          acc += s.minutes / total;
          return (
            <path
              key={s.subject}
              d={arcPath(60, 60, 56, start, acc)}
              fill={s.color}
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="0.6"
              className="transition-all duration-500"
            >
              <title>{`${s.subject}: ${fmt(s.minutes)} (${s.pct.toFixed(0)}%)`}</title>
            </path>
          );
        })}
        <circle cx="60" cy="60" r="30" className="fill-slate-50 dark:fill-slate-900" />
        <text
          x="60"
          y="57"
          textAnchor="middle"
          className="fill-slate-900 text-[11px] font-bold dark:fill-slate-100"
        >
          {fmt(total)}
        </text>
        <text
          x="60"
          y="69"
          textAnchor="middle"
          className="fill-slate-400 text-[6px] uppercase tracking-wide"
        >
          last 7 days
        </text>
      </svg>

      <ul className="w-full max-w-xs space-y-2">
        {slices.map((s) => (
          <li key={s.subject} className="flex items-center gap-2 text-xs">
            <span
              className="h-3 w-3 shrink-0 rounded-sm"
              style={{ backgroundColor: s.color }}
              aria-hidden
            />
            <span className="min-w-0 flex-1 truncate font-medium text-slate-700 dark:text-slate-300">
              {s.subject}
            </span>
            <span className="text-slate-500">
              {fmt(s.minutes)} · {s.pct.toFixed(0)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function fmt(minutes: number): string {
  const h = minutes / 60;
  if (h === 0) return "0h";
  return `${h % 1 === 0 ? h.toFixed(0) : h.toFixed(1)}h`;
}

/* ---------------- Exam Countdown ---------------- */

interface Exam {
  id: string;
  name: string;
  date: string; // YYYY-MM-DD
}

const EXAMS_KEY = "studysprint.exams.v1";

function loadExams(): Exam[] {
  try {
    const raw = localStorage.getItem(EXAMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(
          (e: unknown): e is Exam =>
            typeof e === "object" &&
            e !== null &&
            typeof (e as Exam).id === "string" &&
            typeof (e as Exam).name === "string" &&
            typeof (e as Exam).date === "string",
        )
      : [];
  } catch {
    return [];
  }
}

function daysUntil(date: string, today: string): number {
  const a = new Date(date + "T00:00:00");
  const b = new Date(today + "T00:00:00");
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}

export function ExamCountdown() {
  const [exams, setExams] = useState<Exam[]>(loadExams);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const today = todayStr();

  useEffect(() => {
    try {
      localStorage.setItem(EXAMS_KEY, JSON.stringify(exams));
    } catch {
      // ignore
    }
  }, [exams]);

  const addExam = () => {
    const trimmed = name.trim();
    if (!trimmed || !date || date < today) return;
    setExams((prev) =>
      [...prev, { id: crypto.randomUUID(), name: trimmed, date }].sort((a, b) =>
        a.date.localeCompare(b.date),
      ),
    );
    setName("");
    setDate("");
  };

  const removeExam = (id: string) => setExams((prev) => prev.filter((e) => e.id !== id));

  return (
    <div className="glass-panel rounded-2xl border p-5 shadow-sm">
      <h3 className="section-heading mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
        <CalendarClock className="h-4 w-4 text-emerald-600" /> Exam countdown
      </h3>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto]">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Exam name (e.g. Maths final)"
          aria-label="Exam name"
          className="glass-input w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 dark:border-slate-700 dark:text-slate-100"
        />
        <input
          type="date"
          value={date}
          min={today}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Exam date"
          className="glass-input w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-500 [color-scheme:light] dark:border-slate-700 dark:text-slate-100 dark:[color-scheme:dark]"
        />
        <button
          type="button"
          onClick={addExam}
          className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>

      {exams.length === 0 ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Add an exam date to see a live countdown here.
        </p>
      ) : (
        <ul className="space-y-2">
          {exams.map((e) => {
            const d = daysUntil(e.date, today);
            const label =
              d < 0 ? "Passed" : d === 0 ? "Today!" : d === 1 ? "Tomorrow" : `${d} days left`;
            const urgent = d >= 0 && d <= 7;
            return (
              <li
                key={e.id}
                className={`flex items-center gap-3 rounded-xl p-3 ${
                  urgent
                    ? "bg-rose-50 dark:bg-rose-500/10"
                    : "bg-slate-50 dark:bg-slate-800/50"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {e.name}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{e.date}</p>
                </div>
                <span
                  className={`shrink-0 text-sm font-bold ${
                    d < 0
                      ? "text-slate-400"
                      : urgent
                        ? "text-rose-600 dark:text-rose-400"
                        : "text-emerald-600 dark:text-emerald-400"
                  }`}
                >
                  {label}
                </span>
                <button
                  type="button"
                  aria-label={`Delete ${e.name} countdown`}
                  onClick={() => removeExam(e.id)}
                  className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Focus Timer ---------------- */

const PRESETS = [25, 45, 60];

function mmss(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function FocusTimer() {
  const [durationMin, setDurationMin] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  const pickDuration = (m: number) => {
    setDurationMin(m);
    setSecondsLeft(m * 60);
    setRunning(false);
    setFinished(false);
  };

  const reset = () => {
    setSecondsLeft(durationMin * 60);
    setRunning(false);
    setFinished(false);
  };

  const total = durationMin * 60;
  const frac = total > 0 ? secondsLeft / total : 0;
  const circumference = 2 * Math.PI * 54;

  return (
    <div className="glass-panel rounded-2xl border p-5 shadow-sm">
      <h3 className="section-heading mb-4 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-slate-100">
        <AlarmClock className="h-4 w-4 text-emerald-600" /> Focus timer
      </h3>

      <div className="flex flex-col items-center gap-4">
        <div className="relative h-40 w-40">
          <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              strokeWidth="8"
              className="stroke-slate-200 dark:stroke-slate-800"
            />
            <circle
              cx="60"
              cy="60"
              r="54"
              fill="none"
              strokeWidth="8"
              strokeLinecap="round"
              stroke={finished ? "#10b981" : running ? "#0ea5e9" : "#f59e0b"}
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - frac)}
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold tabular-nums text-slate-900 dark:text-slate-100">
              {mmss(secondsLeft)}
            </span>
            <span className="text-xs text-slate-400">
              {finished ? "Session complete!" : running ? "Focusing..." : "Ready"}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          {PRESETS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => pickDuration(m)}
              aria-pressed={durationMin === m}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                durationMin === m
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                  : "border-slate-300 text-slate-600 hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              }`}
            >
              {m} min
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setFinished(false);
              setRunning((r) => !r);
            }}
            disabled={finished}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : secondsLeft === total ? "Start" : "Resume"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
