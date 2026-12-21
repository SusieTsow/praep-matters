import type { EntryStat } from '../types';

/** New words normally, mistakes more often, mastered words less often. */
export function weightOf(stat?: EntryStat): number {
  if (!stat) return 1.2;
  return Math.max(0.25, 1 + stat.wrong * 1.5 - Math.min(stat.streak, 4) * 0.5);
}

export function pickWeighted<T>(items: readonly T[], weight: (t: T) => number): T {
  let total = 0;
  const ws = items.map((i) => {
    const w = Math.max(0.0001, weight(i));
    total += w;
    return w;
  });
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i += 1) {
    r -= ws[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}
