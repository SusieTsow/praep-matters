import raw from './klett-c1.json';
import type { DataFile, Entry } from '../types';

const data = raw as unknown as DataFile;

export const ENTRIES: Entry[] = data.entries;
export const ENTRY_COUNT = ENTRIES.length;

/** All preposition + case tokens that appear in the table. */
export const DATA_TOKENS: string[] = [...new Set(ENTRIES.flatMap((e) => e.preps))];

/** Word families (keys from data/source.txt). */
export const FAMILIES: Map<string, Entry[]> = new Map();
for (const e of ENTRIES) {
  if (!e.family) continue;
  const list = FAMILIES.get(e.family) ?? [];
  list.push(e);
  FAMILIES.set(e.family, list);
}

/** Token -> all entries that it matches according to the table. */
export const TOKEN_ENTRIES: Map<string, Entry[]> = new Map();
for (const e of ENTRIES) {
  for (const t of e.preps) {
    const list = TOKEN_ENTRIES.get(t) ?? [];
    list.push(e);
    TOKEN_ENTRIES.set(t, list);
  }
}
