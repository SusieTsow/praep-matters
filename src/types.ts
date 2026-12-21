export type Pos = 'verb' | 'noun' | 'adj';

/** A word from the Klett table with all listed preposition + case combinations. */
export interface Entry {
  id: string;
  pos: Pos;
  /** Display form, e.g. "sich freuen", "die Freude", "erfreut" */
  lemma: string;
  /** Tokens such as "auf+A" or "von+D" */
  preps: string[];
  family?: string;
  /** Custom Chinese note from the PDF */
  zh?: string;
  note?: string;
}

export interface DataFile {
  meta: { source: string; rows: number; entryCount: number };
  entries: Entry[];
}

export type Mode = 'falling' | 'odd' | 'multi' | 'family';

export interface Settings {
  pos: Record<Pos, boolean>;
  mistakesOnly: boolean;
}

export interface EntryStat {
  ok: number;
  wrong: number;
  streak: number;
}

export interface StatsData {
  byId: Record<string, EntryStat>;
  best: Partial<Record<Mode, number>>;
}

export interface Summary {
  mode: Mode;
  score: number;
  /** Number of rounds if there is a fixed round count */
  total?: number;
  extra?: string;
  misses: Entry[];
}

export interface GameProps {
  pool: Entry[];
  weight: (e: Entry) => number;
  onResult: (id: string, ok: boolean) => void;
  onFinish: (summary: Summary) => void;
  onExit: () => void;
}
