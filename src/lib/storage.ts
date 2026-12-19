import { useCallback, useEffect, useState } from "react";
import type { Entry } from "./stats";

const ENTRIES_KEY = "studysprint.entries.v3";
const OLD_KEYS = ["studysprint.entries.v1", "studysprint.entries.v2"];
const VERSION_KEY = "studysprint.entries.storage-version";
const GOAL_KEY = "studysprint.goal.v1";

function isEntry(v: unknown): v is Entry {
  if (typeof v !== "object" || v === null) return false;
  const e = v as Record<string, unknown>;
  return (
    typeof e.id === "string" &&
    typeof e.date === "string" &&
    typeof e.subject === "string" &&
    typeof e.topic === "string" &&
    typeof e.minutes === "number" &&
    typeof e.confidence === "number"
  );
}

function loadEntries(): Entry[] {
  try {
    if (localStorage.getItem(VERSION_KEY) !== "3") {
      for (const k of OLD_KEYS) localStorage.removeItem(k);
      localStorage.removeItem(ENTRIES_KEY);
      localStorage.setItem(VERSION_KEY, "3");
    }
    const raw = localStorage.getItem(ENTRIES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function useEntries() {
  const [entries, setEntries] = useState<Entry[]>(loadEntries);

  useEffect(() => {
    try {
      localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
    } catch {
      // storage unavailable
    }
  }, [entries]);

  const addEntry = useCallback((entry: Omit<Entry, "id">) => {
    setEntries((prev) => [{ ...entry, id: crypto.randomUUID() }, ...prev]);
  }, []);

  const updateEntry = useCallback((id: string, entry: Omit<Entry, "id">) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...entry, id } : e)));
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { entries, addEntry, updateEntry, deleteEntry };
}

export function useGoal() {
  const [goal, setGoal] = useState<{ weeklyHours: number }>(() => {
    try {
      const raw = localStorage.getItem(GOAL_KEY);
      if (!raw) return { weeklyHours: 0 };
      const parsed = JSON.parse(raw);
      if (
        typeof parsed === "object" &&
        parsed !== null &&
        typeof parsed.weeklyHours === "number"
      ) {
        return { weeklyHours: parsed.weeklyHours };
      }
      return { weeklyHours: 0 };
    } catch {
      return { weeklyHours: 0 };
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(GOAL_KEY, JSON.stringify(goal));
    } catch {
      // storage unavailable
    }
  }, [goal]);

  const setWeeklyHours = useCallback((h: number) => {
    setGoal({ weeklyHours: h });
  }, []);

  return { goal, setWeeklyHours };
}
