import { useCallback, useEffect, useState } from 'react';
import type { Mode, StatsData } from '../types';

const KEY = 'praep-matters:v1';
const EMPTY: StatsData = { byId: {}, best: {} };

function load(): StatsData {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StatsData;
      return { byId: parsed.byId ?? {}, best: parsed.best ?? {} };
    }
  } catch {
    /* localStorage unavailable: continue without persistence */
  }
  return EMPTY;
}

export function useStats() {
  const [stats, setStats] = useState<StatsData>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(stats));
    } catch {
      /* ignore */
    }
  }, [stats]);

  const record = useCallback((id: string, ok: boolean) => {
    setStats((s) => {
      const prev = s.byId[id] ?? { ok: 0, wrong: 0, streak: 0 };
      const next = ok
        ? { ok: prev.ok + 1, wrong: prev.wrong, streak: prev.streak + 1 }
        : { ok: prev.ok, wrong: prev.wrong + 1, streak: 0 };
      return { ...s, byId: { ...s.byId, [id]: next } };
    });
  }, []);

  const setBest = useCallback((mode: Mode, score: number) => {
    setStats((s) => ((s.best[mode] ?? 0) >= score ? s : { ...s, best: { ...s.best, [mode]: score } }));
  }, []);

  const reset = useCallback(() => setStats({ byId: {}, best: {} }), []);

  return { stats, record, setBest, reset };
}
