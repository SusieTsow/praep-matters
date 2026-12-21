import { ENTRIES, FAMILIES, TOKEN_ENTRIES } from '../data';
import type { Entry } from '../types';
import { confusability, distractors } from './distractors';
import { rand, sample, shuffle } from './format';
import { pickWeighted } from './pick';

type Weight = (e: Entry) => number;

/** Chooses a preposition + case that has enough matching words. */
function pickPrep(pool: Entry[], weight: Weight, minCount: number): string {
  for (let i = 0; i < 40; i += 1) {
    const e = pickWeighted(pool, weight);
    const usable = e.preps.filter((t) => (TOKEN_ENTRIES.get(t)?.length ?? 0) >= minCount);
    if (usable.length) return rand(usable);
  }
  return rand([...TOKEN_ENTRIES.entries()].filter(([, v]) => v.length >= minCount).map(([k]) => k));
}

/** Prefer matching words from the selected pool (part-of-speech filters, mistakes). */
function matching(token: string, pool: Entry[]): Entry[] {
  const all = TOKEN_ENTRIES.get(token) ?? [];
  const ids = new Set(pool.map((e) => e.id));
  const inPool = all.filter((e) => ids.has(e.id));
  return inPool.length >= 3 ? inPool : all;
}

/** Words that do NOT match `token`, but are easily confused with it. */
function confusable(token: string, pool: Entry[], n: number, forbid: Set<string>): Entry[] {
  const ids = new Set(pool.map((e) => e.id));
  const strict = ENTRIES.filter((e) => !e.preps.includes(token) && !forbid.has(e.id));
  const preferred = strict.filter((e) => ids.has(e.id));
  const base = preferred.length >= n * 4 ? preferred : strict;
  const scored = base
    .map((e) => ({ e, s: confusability(token, e.preps) + Math.random() * 2 }))
    .sort((a, b) => b.s - a.s)
    .slice(0, Math.max(12, n * 4));
  return sample(scored.map((x) => x.e), n);
}

export interface OddRound {
  prep: string;
  items: Entry[];
  odd: Entry;
}

export function makeOdd(pool: Entry[], weight: Weight): OddRound {
  const prep = pickPrep(pool, weight, 4);
  const correct = sample(matching(prep, pool), 3);
  const [odd] = confusable(prep, pool, 1, new Set(correct.map((e) => e.id)));
  return { prep, items: shuffle([...correct, odd]), odd };
}

export interface MultiRound {
  prep: string;
  items: Entry[];
  correctIds: string[];
}

export function makeMulti(pool: Entry[], weight: Weight): MultiRound {
  const prep = pickPrep(pool, weight, 4);
  const k = rand([2, 3]);
  const correct = sample(matching(prep, pool), k);
  const wrong = confusable(prep, pool, 6 - k, new Set(correct.map((e) => e.id)));
  return {
    prep,
    items: shuffle([...correct, ...wrong]),
    correctIds: correct.map((e) => e.id),
  };
}

export interface FamilyMember {
  entry: Entry;
  chips: string[];
}

export interface FamilyRound {
  family: string;
  members: FamilyMember[];
}

export function makeFamily(pool: Entry[], weight: Weight): FamilyRound {
  const ids = new Set(pool.map((e) => e.id));
  let options = [...FAMILIES.entries()]
    .map(([name, members]) => ({ name, members: members.filter((m) => ids.has(m.id)) }))
    .filter((f) => f.members.length >= 2);
  if (!options.length) {
    options = [...FAMILIES.entries()].map(([name, members]) => ({ name, members }));
  }
  const chosen = pickWeighted(options, (f) => f.members.reduce((s, m) => s + weight(m), 0));
  const members = sample(chosen.members, 3).map((entry) => ({
    entry,
    chips: shuffle([
      ...entry.preps,
      ...distractors(entry.preps, Math.max(2, 6 - entry.preps.length)),
    ]),
  }));
  return { family: chosen.name, members };
}
