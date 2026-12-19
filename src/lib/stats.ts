export interface Entry {
  id: string;
  date: string;
  subject: string;
  topic: string;
  minutes: number;
  confidence: number;
}

export function todayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function last7Days(): { start: string; end: string } {
  const end = todayStr();
  const d = new Date();
  d.setDate(d.getDate() - 6);
  const start = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { start, end };
}

export function isWithinLast7Days(date: string): boolean {
  const { start, end } = last7Days();
  return date >= start && date <= end;
}

export function formatHours(minutes: number): string {
  const h = minutes / 60;
  if (h === 0) return "0h";
  return `${h % 1 === 0 ? h.toFixed(0) : h.toFixed(1)}h`;
}

export interface SubjectStat {
  subject: string;
  minutes: number;
  avgConfidence: number;
  lastDate: string;
  count: number;
}

export function statsBySubject(entries: Entry[], since?: string): SubjectStat[] {
  const scoped = since ? entries.filter((e) => e.date >= since) : entries;
  const map = new Map<string, SubjectStat>();
  for (const e of scoped) {
    const s = map.get(e.subject) ?? {
      subject: e.subject,
      minutes: 0,
      avgConfidence: 0,
      lastDate: e.date,
      count: 0,
    };
    s.minutes += e.minutes;
    s.count += 1;
    s.avgConfidence += e.confidence;
    if (e.date > s.lastDate) s.lastDate = e.date;
    map.set(e.subject, s);
  }
  return Array.from(map.values())
    .map((s) => ({ ...s, avgConfidence: s.avgConfidence / s.count }))
    .sort((a, b) => b.minutes - a.minutes);
}

export function weakestSubject(entries: Entry[]): SubjectStat | null {
  const all = statsBySubject(entries);
  if (all.length === 0) return null;
  return all.reduce((worst, s) =>
    s.avgConfidence < worst.avgConfidence ||
    (s.avgConfidence === worst.avgConfidence && s.minutes < worst.minutes)
      ? s
      : worst,
  );
}

export function daysSince(date: string, today: string): number {
  const a = new Date(date + "T00:00:00");
  const b = new Date(today + "T00:00:00");
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function neglectedSubjects(entries: Entry[]): { subject: string; days: number }[] {
  const today = todayStr();
  const all = statsBySubject(entries);
  const out: { subject: string; days: number }[] = [];
  for (const s of all) {
    const days = daysSince(s.lastDate, today);
    if (days >= 2) out.push({ subject: s.subject, days });
  }
  return out.sort((a, b) => b.days - a.days);
}

export function isValidDateStr(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + "T00:00:00");
  if (Number.isNaN(d.getTime())) return false;
  const [y, m, day] = value.split("-").map(Number);
  return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day;
}

export const CONFIDENCE_LABELS: Record<number, string> = {
  1: "Very weak",
  2: "Weak",
  3: "Okay",
  4: "Good",
  5: "Strong",
};

export const BAR_COLORS = [
  "bg-emerald-500",
  "bg-sky-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-teal-500",
  "bg-slate-400",
];
