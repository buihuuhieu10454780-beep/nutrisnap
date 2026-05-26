import type { MealLog, User } from "@/types";
import { calculateBMI } from "@/lib/nutrition";

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  weight: number;
}

const KEYS = {
  user: "nutrisnap_user",
  logs: "nutrisnap_logs",
  weight: "nutrisnap_weight",
} as const;

/** Parse + migrate legacy localStorage data → always returns a valid User or null. */
export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEYS.user);
    if (!raw) return null;
    // Use User intersection with index signature for migration mutations
    const d = JSON.parse(raw) as User & { [k: string]: unknown };

    // ── Field-name migrations (old → new) ──────────────────────
    if (!d.nickname && d.name)           d.nickname      = d.name as string;
    if (!d.heightCm && d.height)         d.heightCm      = d.height as number;
    if (!d.weightKg && d.weight)         d.weightKg      = d.weight as number;
    if (!d.birthYear && d.age)           d.birthYear     = new Date().getFullYear() - (d.age as number);
    if (!d.activityLevel && d.activity)  d.activityLevel = d.activity as User["activityLevel"];

    // ── Safe defaults for optional arrays ──────────────────────
    if (!Array.isArray(d.allergies))     d.allergies     = [];
    if (!Array.isArray(d.dislikedFoods)) d.dislikedFoods = [];

    // ── Ensure BMI is a valid number ───────────────────────────
    if (!d.bmi || isNaN(Number(d.bmi))) {
      d.bmi = d.weightKg && d.heightCm
        ? calculateBMI(Number(d.weightKg), Number(d.heightCm))
        : 0;
    }

    // ── Required field guard ───────────────────────────────────
    if (!d.nickname || !d.birthYear || !d.heightCm || !d.weightKg) return null;

    return d as User;
  } catch {
    return null;
  }
}

export function saveUser(user: User): void {
  localStorage.setItem(KEYS.user, JSON.stringify(user));
}

/** date = "YYYY-MM-DD"; omit to get all logs. */
export function getLogs(date?: string): MealLog[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEYS.logs);
  const all: MealLog[] = raw ? JSON.parse(raw) : [];
  if (!date) return all;
  return all.filter((l) => l.loggedAt.startsWith(date));
}

export function saveLog(log: MealLog): void {
  const all = getLogs();
  all.push(log);
  localStorage.setItem(KEYS.logs, JSON.stringify(all));
}

export function deleteLog(id: string): void {
  const remaining = getLogs().filter((l) => l.id !== id);
  localStorage.setItem(KEYS.logs, JSON.stringify(remaining));
}

export function getWeightHistory(): WeightEntry[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(KEYS.weight);
  return raw ? (JSON.parse(raw) as WeightEntry[]) : [];
}

export function saveWeight(entry: WeightEntry): void {
  const history = getWeightHistory().filter((e) => e.date !== entry.date);
  history.push(entry);
  history.sort((a, b) => a.date.localeCompare(b.date));
  localStorage.setItem(KEYS.weight, JSON.stringify(history));
}

export function clearAll(): void {
  Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
  // Clear daily celebration flags
  Object.keys(localStorage).forEach((k) => {
    if (k.startsWith("nutrisnap_celebrated_")) localStorage.removeItem(k);
  });
}

/** Returns true if the goal-met celebration was already shown today. */
export function hasCelebratedToday(date: string): boolean {
  return localStorage.getItem(`nutrisnap_celebrated_${date}`) === "1";
}

export function markCelebratedToday(date: string): void {
  localStorage.setItem(`nutrisnap_celebrated_${date}`, "1");
}

/** Compute consecutive-day streak ending today. */
export function computeStreak(): number {
  const all = getLogs();
  if (all.length === 0) return 0;
  const days = Array.from(new Set(all.map((l) => l.loggedAt.slice(0, 10)))).sort().reverse();
  let streak = 0;
  const cur = new Date();
  for (const day of days) {
    const expected = new Date(cur);
    expected.setDate(cur.getDate() - streak);
    if (day === expected.toISOString().slice(0, 10)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}
