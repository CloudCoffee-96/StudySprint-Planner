import { useState } from "react";
import {
  CONFIDENCE_LABELS,
  isValidDateStr,
  todayStr,
  type Entry,
} from "@/lib/stats";
import { Pencil, Plus, X } from "lucide-react";

interface FormState {
  date: string;
  subject: string;
  topic: string;
  minutes: string;
  confidence: number;
}

interface FormErrors {
  date?: string;
  subject?: string;
  topic?: string;
  minutes?: string;
  confidence?: string;
}

const emptyForm = (): FormState => ({
  date: "",
  subject: "",
  topic: "",
  minutes: "",
  confidence: 0,
});

interface Props {
  editing: Entry | null;
  onSave: (entry: Omit<Entry, "id">) => void;
  onCancelEdit: () => void;
}

export function SessionForm({ editing, onSave, onCancelEdit }: Props) {
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saved, setSaved] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  if (editing && editing.id !== editingId) {
    setEditingId(editing.id);
    setForm({
      date: editing.date,
      subject: editing.subject,
      topic: editing.topic,
      minutes: String(editing.minutes),
      confidence: editing.confidence,
    });
    setErrors({});
  }
  if (!editing && editingId !== null) {
    setEditingId(null);
  }

  const setField = (key: keyof FormState, value: string | number) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  function validate(): boolean {
    const next: FormErrors = {};
    if (!form.date) next.date = "Date is required.";
    else if (!isValidDateStr(form.date)) next.date = "Enter a real calendar date.";
    else if (form.date > todayStr()) next.date = "Date cannot be in the future.";
    if (!form.subject.trim()) next.subject = "Subject is required.";
    if (!form.topic.trim()) next.topic = "Topic is required.";
    const minutes = Number(form.minutes);
    if (form.minutes.trim() === "" || Number.isNaN(minutes) || !Number.isFinite(minutes))
      next.minutes = "Minutes is required.";
    else if (!Number.isInteger(minutes) || minutes <= 0)
      next.minutes = "Minutes must be a positive whole number.";
    else if (minutes > 1440)
      next.minutes = "More than 24 hours in one session? Please check.";
    if (form.confidence < 1 || form.confidence > 5)
      next.confidence = "Pick a confidence from 1 to 5.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      date: form.date,
      subject: form.subject.trim(),
      topic: form.topic.trim(),
      minutes: Number(form.minutes),
      confidence: form.confidence,
    });
    setForm(emptyForm());
    setErrors({});
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const inputClass = (hasError?: string) =>
    `glass-input w-full rounded-xl border px-3 py-2.5 text-sm text-slate-900 placeholder-slate-500 outline-none transition focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 dark:text-slate-100 dark:placeholder-slate-500 ${
      hasError ? "border-rose-400" : "border-slate-300 dark:border-slate-700"
    }`;

  return (
    <form onSubmit={submit} className="glass-panel rounded-2xl border p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="section-heading flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-slate-100">
          {editing ? (
            <Pencil className="h-4 w-4 text-emerald-600" />
          ) : (
            <Plus className="h-4 w-4 text-emerald-600" />
          )}
          {editing ? "Edit session" : "Log a study session"}
        </h2>
        {editing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-3.5 w-3.5" /> Cancel
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="date" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Date
          </label>
          <input
            id="date"
            type="date"
            max={todayStr()}
            value={form.date}
            onChange={(e) => setField("date", e.target.value)}
            className={inputClass(errors.date)}
          />
          {errors.date && <p className="mt-1 text-xs text-rose-600">{errors.date}</p>}
        </div>

        <div>
          <label htmlFor="subject" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Subject
          </label>
          <input
            id="subject"
            name="subject"
            type="text"
            autoComplete="off"
            placeholder="e.g. Science"
            value={form.subject}
            onChange={(e) => setField("subject", e.target.value)}
            className={inputClass(errors.subject)}
          />
          {errors.subject && <p className="mt-1 text-xs text-rose-600">{errors.subject}</p>}
        </div>

        <div>
          <label htmlFor="topic" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Topic (optional)
          </label>
          <input
            id="topic"
            name="topic"
            type="text"
            autoComplete="off"
            placeholder="e.g. Algebra"
            value={form.topic}
            onChange={(e) => setField("topic", e.target.value)}
            className={inputClass(errors.topic)}
          />
          {errors.topic && <p className="mt-1 text-xs text-rose-600">{errors.topic}</p>}
        </div>

        <div>
          <label htmlFor="minutes" className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
            Minutes studied
          </label>
          <input
            id="minutes"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            value={form.minutes}
            onChange={(e) => setField("minutes", e.target.value)}
            className={inputClass(errors.minutes)}
          />
          {errors.minutes && <p className="mt-1 text-xs text-rose-600">{errors.minutes}</p>}
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-1.5 block text-xs font-medium text-slate-600 dark:text-slate-400">
          Confidence{" "}
          {form.confidence > 0 && (
            <span className="text-emerald-600">— {CONFIDENCE_LABELS[form.confidence]}</span>
          )}
        </label>
        <div className="flex gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setField("confidence", n)}
              aria-pressed={form.confidence === n}
              className={`glass-input h-10 flex-1 rounded-xl border text-sm font-semibold transition ${
                form.confidence === n
                  ? "border-emerald-500 bg-emerald-500 text-white shadow-sm"
                  : "border-slate-300 text-slate-600 hover:border-emerald-400 hover:text-emerald-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-400 dark:hover:text-emerald-400"
              }`}
            >
              {n}
            </button>
          ))}
        </div>
        {errors.confidence && <p className="mt-1 text-xs text-rose-600">{errors.confidence}</p>}
      </div>

      <div className="mt-5 flex items-center gap-3">
        <button
          type="submit"
          className="flex-1 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] sm:flex-none sm:px-6"
        >
          {editing ? "Save changes" : "Save session"}
        </button>
        {saved && (
          <span className="text-xs font-medium text-emerald-600">
            Saved — the form has been reset.
          </span>
        )}
      </div>
    </form>
  );
}
