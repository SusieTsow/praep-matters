import { useRef, useState } from 'react';
import { prepLabel } from '../game/format';
import { makeFamily } from '../game/rounds';
import type { Entry, GameProps } from '../types';
import { PosTag } from './EntryDetails';
import { TopBar } from './TopBar';

const ROUNDS = 5;

const sameSet = (a: Set<string>, b: readonly string[]) => a.size === b.length && b.every((x) => a.has(x));

export function FamilyRound({ pool, weight, onResult, onFinish, onExit }: GameProps) {
  const [round, setRound] = useState(() => makeFamily(pool, weight));
  const [index, setIndex] = useState(0);
  const [sel, setSel] = useState<Record<string, Set<string>>>({});
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const missesRef = useRef<Entry[]>([]);

  const toggle = (id: string, chip: string) => {
    if (checked) return;
    setSel((prev) => {
      const set = new Set(prev[id] ?? []);
      if (set.has(chip)) set.delete(chip);
      else set.add(chip);
      return { ...prev, [id]: set };
    });
  };

  const check = () => {
    if (checked) return;
    let right = 0;
    for (const m of round.members) {
      const ok = sameSet(sel[m.entry.id] ?? new Set(), m.entry.preps);
      onResult(m.entry.id, ok);
      if (ok) right += 1;
      else if (!missesRef.current.some((x) => x.id === m.entry.id)) missesRef.current.push(m.entry);
    }
    setScore((s) => s + right);
    setTotal((t) => t + round.members.length);
    setChecked(true);
  };

  const next = () => {
    if (index + 1 >= ROUNDS) {
      onFinish({ mode: 'family', score, total, misses: missesRef.current });
      return;
    }
    setRound(makeFamily(pool, weight));
    setIndex((i) => i + 1);
    setSel({});
    setChecked(false);
  };

  return (
    <div className="screen round">
      <TopBar title="Word Family" onExit={onExit}>
        <span className="hud__item">
          Family <b>{index + 1}</b> / {ROUNDS}
        </span>
        <span className="hud__item">
          <b>{score}</b> / {total}
        </span>
      </TopBar>

      <main className="round__body">
        <p className="round__question">The same word family, often with different prepositions</p>
        <p className="round__prep round__prep--small">{round.family}</p>

        <div className="family">
          {round.members.map((m) => {
            const chosen = sel[m.entry.id] ?? new Set<string>();
            const ok = checked && sameSet(chosen, m.entry.preps);
            return (
              <section key={m.entry.id} className={`family__member${checked ? (ok ? ' is-ok' : ' is-wrong') : ''}`}>
                <header className="family__head">
                  <PosTag pos={m.entry.pos} />
                  <span className="family__lemma">{m.entry.lemma}</span>
                  <span className="family__count">choose {m.entry.preps.length}</span>
                </header>
                <div className="chips">
                  {m.chips.map((c) => {
                    const cls = ['chip'];
                    const isSel = chosen.has(c);
                    const isRight = m.entry.preps.includes(c);
                    if (isSel) cls.push('is-selected');
                    if (checked && isRight && isSel) cls.push('is-ok');
                    if (checked && isRight && !isSel) cls.push('is-missed');
                    if (checked && !isRight && isSel) cls.push('is-wrong');
                    return (
                      <button
                        key={c}
                        type="button"
                        className={cls.join(' ')}
                        aria-pressed={isSel}
                        disabled={checked}
                        onClick={() => toggle(m.entry.id, c)}
                      >
                        {prepLabel(c)}
                      </button>
                    );
                  })}
                </div>
                {checked && m.entry.zh && <p className="details__zh">{m.entry.zh}</p>}
                {checked && m.entry.note && <p className="details__note">{m.entry.note}</p>}
              </section>
            );
          })}
        </div>

        <div className="feedback">
          {checked ? (
            <button type="button" className="btn btn--primary" onClick={next}>
              {index + 1 >= ROUNDS ? 'Results' : 'Continue'}
            </button>
          ) : (
            <button type="button" className="btn btn--primary" onClick={check}>
              Check
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
