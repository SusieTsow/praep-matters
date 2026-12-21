import { useState } from 'react';
import { prepLabel } from '../game/format';
import { makeOdd } from '../game/rounds';
import type { Entry, GameProps } from '../types';
import { EntryDetails, PosTag } from './EntryDetails';
import { TimerBar, TopBar } from './TopBar';

const ROUNDS = 10;
const SECONDS = 14;
const TIMEOUT = '__timeout__';

export function OddOneOut({ pool, weight, onResult, onFinish, onExit }: GameProps) {
  const [round, setRound] = useState(() => makeOdd(pool, weight));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [misses, setMisses] = useState<Entry[]>([]);
  const answered = picked !== null;

  const settle = (id: string) => {
    if (answered) return;
    const ok = id === round.odd.id;
    setPicked(id);
    if (ok) setScore((s) => s + 1);
    else setMisses((m) => [...m, round.odd]);
    onResult(round.odd.id, ok);
  };

  const next = () => {
    if (index + 1 >= ROUNDS) {
      onFinish({ mode: 'odd', score, total: ROUNDS, misses });
      return;
    }
    setRound(makeOdd(pool, weight));
    setIndex((i) => i + 1);
    setPicked(null);
  };

  return (
    <div className="screen round">
      <TopBar title="Odd One Out" onExit={onExit}>
        <span className="hud__item">
          Round <b>{index + 1}</b> / {ROUNDS}
        </span>
        <span className="hud__item">
          <b>{score}</b> correct
        </span>
      </TopBar>

      <TimerBar key={index} seconds={SECONDS} running={!answered} onExpire={() => settle(TIMEOUT)} />

      <main className="round__body">
        <p className="round__question">Which word does not match</p>
        <p className="round__prep">{prepLabel(round.prep)}</p>

        <div className="card-grid">
          {round.items.map((e) => {
            const cls = ['pick-card'];
            if (answered && e.id === round.odd.id) cls.push('is-odd');
            if (answered && picked === e.id && e.id !== round.odd.id) cls.push('is-wrong');
            return (
              <button
                key={e.id}
                type="button"
                className={cls.join(' ')}
                disabled={answered}
                onClick={() => settle(e.id)}
              >
                <PosTag pos={e.pos} />
                <span className="pick-card__lemma">{e.lemma}</span>
                {answered && <span className="pick-card__preps">{e.preps.map(prepLabel).join(' · ')}</span>}
              </button>
            );
          })}
        </div>

        {answered && (
          <div className="feedback">
            <p className={picked === round.odd.id ? 'feedback__title is-ok' : 'feedback__title is-bad'}>
              {picked === round.odd.id
                ? 'Correct.'
                : picked === TIMEOUT
                  ? 'Time expired.'
                  : 'Not quite.'}{' '}
              The odd one out is <b>{round.odd.lemma}</b>.
            </p>
            <EntryDetails entry={round.odd} />
            <button type="button" className="btn btn--primary" onClick={next}>
              {index + 1 >= ROUNDS ? 'Results' : 'Continue'}
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
