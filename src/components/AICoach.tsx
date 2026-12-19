import { useEffect, useMemo, useRef, useState } from "react";
import { formatHours, isWithinLast7Days, weakestSubject, type Entry } from "@/lib/stats";

interface Props {
  entries: Entry[];
  goal: number;
}

interface Pos {
  x: number;
  y: number;
}

const ROBOT_SIZE = 72;
const MARGIN = 16;
const MOVE_MS = 16000;

function randomPos(): Pos {
  const maxX = window.innerWidth - ROBOT_SIZE - MARGIN;
  const maxY = window.innerHeight - ROBOT_SIZE - MARGIN;
  return {
    x: MARGIN + Math.random() * Math.max(maxX - MARGIN, 0),
    y: MARGIN + Math.random() * Math.max(maxY - MARGIN, 0),
  };
}

export function AICoach({ entries, goal }: Props) {
  const [pos, setPos] = useState<Pos>({ x: 24, y: window.innerHeight - 140 });
  const [facingLeft, setFacingLeft] = useState(false);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const prevPos = useRef<Pos>(pos);

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      setPos((prev) => {
        const next = randomPos();
        setFacingLeft(next.x < prev.x);
        prevPos.current = next;
        return next;
      });
    }, MOVE_MS);
    return () => window.clearInterval(id);
  }, []);

  const tip = useMemo(() => {
    const weekMinutes = entries
      .filter((e) => isWithinLast7Days(e.date))
      .reduce((sum, e) => sum + e.minutes, 0);
    const weakest = weakestSubject(entries);

    if (entries.length === 0) {
      return "Hi, I'm AI Coach! Log your first study session and I'll keep an eye on your progress.";
    }
    if (goal > 0) {
      const goalMinutes = goal * 60;
      if (weekMinutes >= goalMinutes) {
        return `Weekly goal smashed — ${formatHours(weekMinutes)} logged. Want to keep the streak going?`;
      }
      const left = ((goalMinutes - weekMinutes) / 60).toFixed(1);
      return `You're ${left}h away from your ${goal}h weekly goal. A short session now would help!`;
    }
    if (weakest) {
      return `${weakest.subject} looks like your trickiest subject right now. Fancy a quick review?`;
    }
    return `You've logged ${formatHours(weekMinutes)} in the last 7 days. Consistency is the secret sauce!`;
  }, [entries, goal]);

  return (
    <div
      className="fixed z-50"
      style={{
        left: 0,
        top: 0,
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        transition: "transform 15s ease-in-out",
      }}
    >
      <div className="relative">
        {bubbleOpen && (
          <div
            role="status"
            className="coach-bubble absolute bottom-full left-1/2 mb-3 w-56 -translate-x-1/2 rounded-2xl border border-slate-200 bg-white/95 p-3 text-xs leading-relaxed text-slate-700 shadow-xl backdrop-blur dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-200"
          >
            {tip}
            <button
              type="button"
              aria-label="Dismiss message"
              onClick={() => setBubbleOpen(false)}
              className="absolute -right-1.5 -top-1.5 h-5 w-5 rounded-full bg-slate-800 text-[10px] font-bold text-white transition hover:bg-slate-600"
            >
              ×
            </button>
          </div>
        )}

        <button
          type="button"
          aria-label="AI Coach — your study assistant"
          title="AI Coach"
          onClick={() => setBubbleOpen((v) => !v)}
          className="coach-bob block cursor-pointer rounded-full transition-transform duration-200 hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <svg
            viewBox="0 0 72 72"
            width={ROBOT_SIZE}
            height={ROBOT_SIZE}
            className="drop-shadow-lg"
            style={{ transform: facingLeft ? "scaleX(-1)" : undefined }}
          >
            {/* antenna with heart tip */}
            <line x1="36" y1="9" x2="36" y2="17" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="36" cy="7" r="4" fill="#fb7185">
              <animate attributeName="opacity" values="1;0.45;1" dur="1.8s" repeatCount="indefinite" />
            </circle>
            {/* head: soft rounded capsule */}
            <rect x="15" y="17" width="42" height="30" rx="15" fill="#f8fafc" stroke="#64748b" strokeWidth="2.5" />
            {/* inner face screen */}
            <rect x="20" y="22" width="32" height="20" rx="10" fill="#0f172a" opacity="0.92" />
            {/* sparkly eyes with catchlights */}
            <circle cx="29" cy="31" r="3.6" fill="#5eead4">
              <animate attributeName="ry" values="3.6;3.6;0.4;3.6" keyTimes="0;0.86;0.93;1" dur="5s" repeatCount="indefinite" />
            </circle>
            <circle cx="43" cy="31" r="3.6" fill="#5eead4">
              <animate attributeName="ry" values="3.6;3.6;0.4;3.6" keyTimes="0;0.86;0.93;1" dur="5s" repeatCount="indefinite" />
            </circle>
            <circle cx="30.4" cy="29.6" r="1.1" fill="#f0fdfa" />
            <circle cx="44.4" cy="29.6" r="1.1" fill="#f0fdfa" />
            {/* happy closed-mouth smile */}
            <path d="M31 37 Q36 40 41 37" stroke="#5eead4" strokeWidth="1.8" fill="none" strokeLinecap="round" />
            {/* blush cheeks */}
            <ellipse cx="22.5" cy="35" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.55" />
            <ellipse cx="49.5" cy="35" rx="2.6" ry="1.6" fill="#fb7185" opacity="0.55" />
            {/* chubby round body */}
            <rect x="22" y="48" width="28" height="17" rx="8.5" fill="#38bdf8" stroke="#64748b" strokeWidth="2.5" />
            {/* heart button on chest */}
            <path
              d="M36 61.2 C33 58.6 30.8 56.8 30.8 54.6 C30.8 53 32 51.9 33.5 51.9 C34.6 51.9 35.5 52.5 36 53.3 C36.5 52.5 37.4 51.9 38.5 51.9 C40 51.9 41.2 53 41.2 54.6 C41.2 56.8 39 58.6 36 61.2 Z"
              fill="#f0fdfa"
            >
              <animate attributeName="opacity" values="1;0.55;1" dur="2.4s" repeatCount="indefinite" />
            </path>
            {/* stubby wings */}
            <path d="M22 54 Q15 51 14 56 Q17 59 22 58 Z" fill="#7dd3fc" stroke="#64748b" strokeWidth="2" strokeLinejoin="round">
              <animateTransform attributeName="transform" type="rotate" values="0 22 56; -14 22 56; 0 22 56" dur="2.2s" repeatCount="indefinite" />
            </path>
            <path d="M50 54 Q57 51 58 56 Q55 59 50 58 Z" fill="#7dd3fc" stroke="#64748b" strokeWidth="2" strokeLinejoin="round">
              <animateTransform attributeName="transform" type="rotate" values="0 50 56; 14 50 56; 0 50 56" dur="2.2s" repeatCount="indefinite" />
            </path>
            {/* tiny feet */}
            <ellipse cx="30" cy="66.5" rx="3.4" ry="1.8" fill="#475569" />
            <ellipse cx="42" cy="66.5" rx="3.4" ry="1.8" fill="#475569" />
          </svg>
        </button>
      </div>
    </div>
  );
}
