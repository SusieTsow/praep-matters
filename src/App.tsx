import { useCallback, useMemo, useState } from 'react';
import { FallingGame } from './components/FallingGame';
import { FamilyRound } from './components/FamilyRound';
import { Menu } from './components/Menu';
import { MultiMatch } from './components/MultiMatch';
import { OddOneOut } from './components/OddOneOut';
import { SummaryScreen } from './components/SummaryScreen';
import { ENTRIES } from './data';
import { weightOf } from './game/pick';
import { useStats } from './hooks/useStats';
import type { Entry, Mode, Settings, Summary } from './types';

type Screen =
  | { kind: 'menu' }
  | { kind: 'play'; mode: Mode; pool: Entry[]; key: number }
  | { kind: 'summary'; summary: Summary; pool: Entry[] };

const DEFAULT_SETTINGS: Settings = {
  pos: { verb: true, noun: true, adj: true },
  mistakesOnly: false,
};

export default function App() {
  const { stats, record, setBest, reset } = useStats();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [screen, setScreen] = useState<Screen>({ kind: 'menu' });
  const [runs, setRuns] = useState(0);

  const weight = useCallback((e: Entry) => weightOf(stats.byId[e.id]), [stats.byId]);

  const filtered = useMemo(() => ENTRIES.filter((e) => settings.pos[e.pos]), [settings.pos]);
  const mistakes = useMemo(
    () => filtered.filter((e) => (stats.byId[e.id]?.wrong ?? 0) > 0 && (stats.byId[e.id]?.streak ?? 0) < 3),
    [filtered, stats.byId],
  );

  const start = (mode: Mode, pool?: Entry[]) => {
    const chosen = pool ?? (settings.mistakesOnly && mistakes.length >= 5 ? mistakes : filtered);
    setRuns((n) => n + 1);
    setScreen({ kind: 'play', mode, pool: chosen, key: runs + 1 });
  };

  const finish = (summary: Summary) => {
    setBest(summary.mode, summary.score);
    setScreen((s) => ({ kind: 'summary', summary, pool: s.kind === 'play' ? s.pool : filtered }));
  };

  const menu = () => setScreen({ kind: 'menu' });

  if (screen.kind === 'menu') {
    return (
      <Menu
        settings={settings}
        onSettings={setSettings}
        stats={stats}
        mistakeCount={mistakes.length}
        onStart={(m) => start(m)}
        onReset={reset}
      />
    );
  }

  if (screen.kind === 'summary') {
    const { summary, pool } = screen;
    return (
      <SummaryScreen
        summary={summary}
        best={stats.best[summary.mode]}
        onAgain={() => start(summary.mode, pool)}
        onMenu={menu}
      />
    );
  }

  const props = { pool: screen.pool, weight, onResult: record, onFinish: finish, onExit: menu };
  switch (screen.mode) {
    case 'falling':
      return <FallingGame key={screen.key} {...props} />;
    case 'odd':
      return <OddOneOut key={screen.key} {...props} />;
    case 'multi':
      return <MultiMatch key={screen.key} {...props} />;
    case 'family':
      return <FamilyRound key={screen.key} {...props} />;
  }
}
