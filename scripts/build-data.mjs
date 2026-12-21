// Generates src/data/klett-c1.json from data/source.txt.
// Identical words (part of speech + lemma) from multiple rows are merged into one entry;
// their prepositions are combined.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const text = readFileSync(new URL('data/source.txt', root), 'utf8');

const TOKEN = /^[a-zäöüß]+\+(A|D)$/;
const CELLS = ['verb', 'noun', 'adj'];

const map = new Map();
const order = [];
let rows = 0;

text.split('\n').forEach((raw, i) => {
  const line = raw.trim();
  if (!line || line.startsWith('#')) return;
  rows += 1;

  const [verb = '', noun = '', adj = '', preps = '', family = '', zh = '', note = ''] =
    line.split('|').map((s) => s.trim());

  const tokens = preps.split('/').map((s) => s.trim()).filter(Boolean);
  if (!tokens.length || !tokens.every((t) => TOKEN.test(t))) {
    throw new Error(`Line ${i + 1}: invalid preposition "${preps}" in "${line}"`);
  }

  const zhAll = zh.startsWith('*');
  const zhText = zhAll ? zh.slice(1) : zh;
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
      if (zhText && (zhAll || first) && !e.zh) e.zh = zhText;
      if (note && first && !e.note) e.note = note;
      first = false;
    }
  });
});

const entries = order.map((e, i) => ({ id: `${e.pos[0]}${i + 1}`, ...e }));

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
    source: 'Klett, Kontext C1: Verbs, nouns, adjectives with prepositions',
    rows,
    entryCount: entries.length,
    counts,
  },
  entries,
};

writeFileSync(new URL('src/data/klett-c1.json', root), JSON.stringify(out, null, 1) + '\n');

console.log(`Rows: ${rows}  Entries: ${entries.length}  (V ${counts.verb} / N ${counts.noun} / Adj ${counts.adj})`);
console.log(`Preposition+case variants: ${tokens.length}`);
console.log(`Families: ${Object.keys(families).length}`);
