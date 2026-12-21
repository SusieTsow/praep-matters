import { DATA_TOKENS } from '../data';
import { splitToken } from './format';

/** Alternating prepositions: "same preposition, different case" is a real trap here. */
const WECHSEL = ['an', 'auf', 'in', 'über', 'vor', 'unter', 'zwischen'];

/** Prepositions that are commonly confused with one another. */
const GROUPS: string[][] = [
  ['auf', 'an', 'in', 'über'],
  ['von', 'vor', 'aus'],
  ['für', 'um', 'zu', 'gegen'],
  ['mit', 'bei', 'nach', 'durch'],
  ['gegenüber', 'gegen', 'zu'],
];

const POOL: string[] = [
  ...new Set([...DATA_TOKENS, ...WECHSEL.flatMap((p) => [`${p}+A`, `${p}+D`])]),
];

export const sameGroup = (a: string, b: string): boolean =>
  GROUPS.some((g) => g.includes(a) && g.includes(b));

/** How easily can `token` be confused with one of the valid tokens? */
export function confusability(token: string, valid: readonly string[]): number {
  const { prep, kase } = splitToken(token);
  let s = 0;
  for (const v of valid) {
    const t = splitToken(v);
    if (t.prep === prep) s = Math.max(s, 4);
    else if (sameGroup(prep, t.prep)) s = Math.max(s, 2.5);
    else if (t.kase === kase) s = Math.max(s, 0.6);
  }
  return s;
}

/**
 * Incorrect answer choices: prefer the same preposition with a different case,
 * then prepositions from the same confusion group, then random options.
 * Anything that matches the word according to the table is never offered as a wrong option.
 */
export function distractors(valid: readonly string[], n: number, exclude: readonly string[] = []): string[] {
  const banned = new Set([...valid, ...exclude]);
  return POOL.filter((t) => !banned.has(t))
    .map((t) => ({ t, s: confusability(t, valid) + Math.random() * 1.5 }))
    .sort((a, b) => b.s - a.s)
    .slice(0, n)
    .map((x) => x.t);
}
