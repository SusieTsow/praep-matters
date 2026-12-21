import { useRef, useState } from 'react';
import { prepLabel } from '../game/format';
import { makeMulti } from '../game/rounds';
import type { Entry, GameProps } from '../types';
import { PosTag } from './EntryDetails';
import { TimerBar, TopBar } from './TopBar';

const ROUNDS = 8;
const SECONDS = 22;

export function MultiMatch({ pool, weight, onResult, onFinish, onExit }: GameProps) {
  const [round, setRound] = useState(() => makeMulti(pool, weight));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [exact, setExact] = useState(false);
  const missesRef = useRef<Entry[]>([]);

  const toggle = (id: string) => {
    if (checked) return;
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const check = () => {
    if (checked) return;
    let allOk = true;
    for (const e of round.items) {
      const ok = round.correctIds.includes(e.id) === selected.has(e.id);
      onResult(e.id, ok);
      if (!ok) {
        allOk = false;
        if (!missesRef.current.some((m) => m.id === e.id)) missesRef.current.push(e);
      }
    }
    setExact(allOk);
    if (allOk) setScore((s) => s + 1);
    setChecked(true);
  };

  const next = () => {
    if (index + 1 >= ROUNDS) {
      onFinish({ mode: 'multi', score, total: ROUNDS, misses: missesRef.current });
      return;
    }
    setRound(makeMulti(pool, weight));
    setIndex((i) => i + 1);
    setSelected(new Set());
    setChecked(false);
  };

  return (
    <div className="screen round">
      <TopBar title="All Matches" onExit={onExit}>
        <span className="hud__item">
          Round <b>{index + 1}</b> / {ROUNDS}
        </span>
        <span className="hud__item">
          <b>{score}</b> perfect
        </span>
      </TopBar>

      <TimerBar key={index} seconds={SECONDS} running={!checked} onExpire={check} />

      <main className="round__body">
        <p className="round__question">Select all words that match this preposition</p>
        <p className="round__prep">{prepLabel(round.prep)}</p>
        <p className="round__hint">{round.correctIds.length} of 6 match</p>

        <div className="card-grid card-grid--six">
          {round.items.map((e) => {
            const isCorrect = round.correctIds.includes(e.id);
            const isSel = selected.has(e.id);
            const cls = ['pick-card'];
            if (isSel) cls.push('is-selected');
            if (checked && isCorrect && isSel) cls.push('is-ok');
            if (checked && isCorrect && !isSel) cls.push('is-missed');
            if (checked && !isCorrect && isSel) cls.push('is-wrong');
            return (
              <button
                key={e.id}
                type="button"
                className={cls.join(' ')}
                aria-pressed={isSel}
                disabled={checked}
                onClick={() => toggle(e.id)}
              >
                <PosTag pos={e.pos} />
                <span className="pick-card__lemma">{e.lemma}</span>
                {checked && <span className="pick-card__preps">{e.preps.map(prepLabel).join(' · ')}</span>}
              </button>
            );
          })}
        </div>

        <div className="feedback">
          {checked && (
            <p className={exact ? 'feedback__title is-ok' : 'feedback__title is-bad'}>
              {exact ? 'Everything is correct.' : 'Not quite: a missing correct answer is green; an incorrect answer is red.'}
            </p>
          )}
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
