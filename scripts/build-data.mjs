// Generates src/data/words.json from data/source.txt.
// Identical words (part of speech + lemma) from multiple rows are merged into one entry;
// their prepositions are combined.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = readFileSync(new URL('data/source.txt', root), 'utf8');
const translations = JSON.parse(readFileSync(new URL('data/zh.json', root), 'utf8'));

const TOKEN = /^[a-zäöüß]+\+(A|D)$/;
const CELLS = ['verb', 'noun', 'adj'];

const map = new Map();
const order = [];
let rows = 0;

text.split('\n').forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith('#')) return;
  rows += 1;

  const parts = line.split('|').map((s) => s.trim());
  const [verb = '', noun = '', adj = '', preps = '', family = ''] = parts;
  const note = parts.length >= 7 ? parts[6] : '';

  const tokens = preps.split('/').map((s) => s.trim()).filter(Boolean);
  if (!tokens.length || !tokens.every((t) => TOKEN.test(t))) {
    throw new Error(`Line ${i + 1}: invalid preposition "${preps}" in "${line}"`);
  }

  let first = true;

  [verb, noun, adj].forEach((cell, idx) => {
    if (!cell) return;
    for (const lemma of cell.split(' / ').map((s) => s.trim()).filter(Boolean)) {
      const pos = CELLS[idx];
      const key = `${pos}:${lemma}`;
      let e = map.get(key);
      if (!e) {
        e = { pos, lemma, preps: [] };
        map.set(key, e);
        order.push(e);
      }
      for (const t of tokens) if (!e.preps.includes(t)) e.preps.push(t);
      if (family && !e.family) e.family = family;
      if (note && first && !e.note) e.note = note;
      first = false;
    }
  });
});

const entries = order.map((e, i) => ({ id: `${e.pos[0]}${i + 1}`, ...e }));
const entryKeys = new Set(entries.map((e) => `${e.pos}:${e.lemma}`));

for (const key of Object.keys(translations)) {
  if (!entryKeys.has(key)) {
    throw new Error(`Chinese translation key "${key}" does not match an entry`);
  }
}

for (const e of entries) {
  const key = `${e.pos}:${e.lemma}`;
  if (Object.prototype.hasOwnProperty.call(translations, key)) {
    e.zh = translations[key];
  } else {
    console.warn(`Warning: no Chinese translation for "${key}"`);
  }
}

const counts = { verb: 0, noun: 0, adj: 0 };
for (const e of entries) counts[e.pos] += 1;
const tokens = [...new Set(entries.flatMap((e) => e.preps))].sort();

const families = {};
for (const e of entries) if (e.family) (families[e.family] ??= []).push(e.lemma);
for (const [k, v] of Object.entries(families)) {
  if (v.length < 2) throw new Error(`Family "${k}" has only one member: ${v}`);
}

const out = {
  meta: {
    rows,
    entryCount: entries.length,
    counts,
  },
  entries,
};

writeFileSync(new URL('src/data/words.json', root), JSON.stringify(out, null, 1) + '\n');

console.log(`Rows: ${rows}  Entries: ${entries.length}  (V ${counts.verb} / N ${counts.noun} / Adj ${counts.adj})`);
console.log(`Preposition+case variants: ${tokens.length}`);
console.log(`Families: ${Object.keys(families).length}`);
