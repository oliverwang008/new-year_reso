// Pure date + streak + statistics helpers. No DOM, fully unit-testable.
// Streak rule (PRD FR-6): a single isolated missed day is forgiven ("grace");
// two missed days in a row end the streak.

export const MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];

export function toKey(d: Date): string {
  return (
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0")
  );
}
export function todayKey(): string {
  return toKey(new Date());
}
export function parseKey(k: string): Date {
  const [y, m, d] = k.split("-").map(Number);
  return new Date(y, m - 1, d);
}
export function addDays(k: string, n: number): string {
  const d = parseKey(k);
  d.setDate(d.getDate() + n);
  return toKey(d);
}
export function dayDiff(a: string, b: string): number {
  return Math.round((parseKey(b).getTime() - parseKey(a).getTime()) / 86400000);
}
export function fmtDate(k: string): string {
  return parseKey(k).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/** Dec 31 of the given date's year (default: now), as a YYYY-MM-DD key.
 *  Single source of truth for when a future-self letter unseals. */
export function yearEndKey(d: Date = new Date()): string {
  return toKey(new Date(d.getFullYear(), 11, 31));
}

export function currentStreak(set: Set<string>): { streak: number; grace: number } {
  let streak = 0;
  let grace = 0;
  let cur = todayKey();
  if (!set.has(cur)) cur = addDays(cur, -1); // not checked in yet today — don't penalize
  while (true) {
    if (set.has(cur)) {
      streak++;
      cur = addDays(cur, -1);
    } else if (streak > 0 && set.has(addDays(cur, -1))) {
      grace++; // bridge a single isolated miss
      cur = addDays(cur, -1);
    } else {
      break;
    }
  }
  return { streak, grace };
}

export function longestStreak(set: Set<string>): number {
  const days = [...set].sort();
  if (!days.length) return 0;
  let run = 0;
  let best = 0;
  let cur = days[0];
  const last = days[days.length - 1];
  while (dayDiff(cur, last) >= 0) {
    if (set.has(cur)) {
      run++;
      best = Math.max(best, run);
    } else if (set.has(addDays(cur, -1)) && set.has(addDays(cur, 1))) {
      // isolated single gap: bridge, keep run
    } else {
      run = 0;
    }
    cur = addDays(cur, 1);
  }
  return best;
}

export function windowRange(created: string, win: string): [string, string] {
  const end = todayKey();
  if (win === "7") return [addDays(end, -6), end];
  if (win === "30") return [addDays(end, -29), end];
  if (win === "365") return [addDays(end, -364), end];
  return [created || end, end];
}

export function countInRange(set: Set<string>, start: string, end: string): number {
  let n = 0;
  let cur = start;
  while (dayDiff(cur, end) >= 0) {
    if (set.has(cur)) n++;
    cur = addDays(cur, 1);
  }
  return n;
}

export function completion(set: Set<string>, start: string, end: string): number {
  const total = dayDiff(start, end) + 1;
  if (total <= 0) return 0;
  return Math.min(100, Math.round((countInRange(set, start, end) / total) * 100));
}

export function nextMilestone(streak: number): { target: number; left: number } | null {
  const t = MILESTONES.find((m) => m > streak);
  return t ? { target: t, left: t - streak } : null;
}

// Deterministic PRNG so each resolution's constellation is stable across renders.
export function hashStr(s: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function mulberry32(a: number): () => number {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
