import { useEffect, useRef } from 'react';
import { prepLabel } from '../game/format';
import { progressOf, START_LIVES, targetOf, useFalling } from '../hooks/useFalling';
import type { GameProps } from '../types';
import { EntryDetails, PosTag } from './EntryDetails';
import { TopBar } from './TopBar';

export function FallingGame({ pool, weight, onResult, onFinish, onExit }: GameProps) {
  const { state: s, answerAt, dismiss, togglePause } = useFalling(pool, weight, onResult);
  const target = targetOf(s);
  const finished = useRef(false);

  useEffect(() => {
    if (s.over && !finished.current) {
      finished.current = true;
      onFinish({
        mode: 'falling',
        score: s.score,
        extra: `Level ${s.level} · ${s.solved} correct · longest streak ${s.bestCombo}`,
        misses: s.misses,
      });
    }
  });

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '1' || e.key === '2' || e.key === '3') answerAt(Number(e.key) - 1);
      else if (e.key === 'Enter' || e.key === ' ') {
        if (s.feedback) {
          e.preventDefault();
          dismiss();
        }
      } else if (e.key === 'p' || e.key === 'P') togglePause();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [answerAt, dismiss, togglePause, s]);

  const fb = s.feedback;

  return (
    <div className="screen falling">
      <TopBar title="Falling Words" onExit={onExit}>
        <button type="button" className="btn btn--ghost" onClick={togglePause}>
          {s.paused ? 'Resume' : 'Pause'}
        </button>
      </TopBar>

      <div className="hud">
        <span className="hud__item">
          <b>{s.score}</b> points
        </span>
        <span className="hud__item">
          Level <b>{s.level}</b>
        </span>
        <span className={`hud__item${s.combo >= 3 ? ' is-hot' : ''}`}>
          Streak <b>{s.combo}</b>
        </span>
        <span className="hud__lives" aria-label={`${s.lives} lives`}>
          {Array.from({ length: START_LIVES }, (_, i) => (
            <span key={i} className={i < s.lives ? 'heart' : 'heart is-lost'}>
              ♥
            </span>
          ))}
        </span>
      </div>

      <div className="arena">
        {s.words.map((w) => {
          const p = progressOf(s, w);
          const cls = ['word-card', `word-card--${w.entry.pos}`];
          if (target && w.id === target.id) cls.push('is-target');
          if (p > 0.8) cls.push('is-danger');
          return (
            <div key={w.id} className={cls.join(' ')} style={{ left: `${w.x}%`, top: `${p * 100}%` }}>
              <PosTag pos={w.entry.pos} />
              <span className="word-card__lemma">{w.entry.lemma}</span>
            </div>
          );
        })}
        {s.words.length === 0 && !fb && <p className="arena__hint">Starting soon …</p>}
        <div className="arena__floor" />

        {s.paused && (
          <div className="overlay">
            <div className="overlay__card">
              <h2>Paused</h2>
              <button type="button" className="btn btn--primary" onClick={togglePause}>
              Resume
              </button>
            </div>
          </div>
        )}

        {fb && (
          <div className="overlay" role="alert">
            <div className="overlay__card">
              <p className="overlay__kicker">{fb.kind === 'miss' ? 'Too slow' : 'Not quite'}</p>
              <h2 className="overlay__title">
                <PosTag pos={fb.entry.pos} /> {fb.entry.lemma}
              </h2>
              {fb.chosen && (
                <p className="overlay__chosen">
                  Your answer: <s>{prepLabel(fb.chosen)}</s>
                </p>
              )}
              <p className="overlay__label">Correct according to the table</p>
              <EntryDetails entry={fb.entry} />
              <button type="button" className="btn btn--primary" onClick={dismiss}>
                {s.lives <= 0 ? 'Results' : 'Continue'} <kbd>Enter</kbd>
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="options">
        {[0, 1, 2].map((i) => {
          const opt = target?.options[i];
          return (
            <button
              key={i}
              type="button"
              className="option"
              disabled={!opt || s.paused || !!fb}
              onClick={() => answerAt(i)}
            >
              <kbd>{i + 1}</kbd>
              <span>{opt ? prepLabel(opt) : '…'}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
