import type { Pos } from '../types';

/** "auf+A" -> "auf + A" (as it appears in the table) */
export const prepLabel = (token: string): string => token.replace('+', ' + ');

export const splitToken = (token: string): { prep: string; kase: string } => {
  const [prep, kase] = token.split('+');
  return { prep, kase };
};

export const POS_LABEL: Record<Pos, string> = {
  verb: 'Verb',
  noun: 'Noun',
  adj: 'Adjective',
};

export function shuffle<T>(items: readonly T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const rand = <T,>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)];

export const sample = <T,>(items: readonly T[], n: number): T[] => shuffle(items).slice(0, n);
