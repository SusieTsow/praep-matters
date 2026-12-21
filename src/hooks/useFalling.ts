import { useCallback, useEffect, useReducer, useRef } from 'react';
import { distractors } from '../game/distractors';
import { rand, shuffle } from '../game/format';
import { pickWeighted } from '../game/pick';
import type { Entry } from '../types';

export interface FallingWord {
  id: number;
  entry: Entry;
  /** Left position as a percentage of the playfield width */
  x: number;
  born: number;
  duration: number;
  options: string[];
}

export interface Feedback {
  entry: Entry;
  kind: 'wrong' | 'miss';
  chosen?: string;
}

export interface FallingState {
  t: number;
  nextSpawn: number;
  nextId: number;
  words: FallingWord[];
  score: number;
  combo: number;
  bestCombo: number;
  lives: number;
  level: number;
  solved: number;
  feedback: Feedback | null;
  over: boolean;
  paused: boolean;
  misses: Entry[];
  recent: string[];
  lastX: number;
}

export const START_LIVES = 3;
export const WORDS_PER_LEVEL = 6;

const initial = (): FallingState => ({
  t: 0,
  nextSpawn: 500,
  nextId: 1,
  words: [],
  score: 0,
  combo: 0,
  bestCombo: 0,
  lives: START_LIVES,
  level: 1,
  solved: 0,
  feedback: null,
  over: false,
  paused: false,
  misses: [],
  recent: [],
  lastX: 30,
});

export const progressOf = (s: FallingState, w: FallingWord): number =>
  Math.min(1, Math.max(0, (s.t - w.born) / w.duration));

/** The word that has fallen the farthest is the current task. */
export function targetOf(s: FallingState): FallingWord | null {
  let best: FallingWord | null = null;
  for (const w of s.words) {
    if (!best || progressOf(s, w) > progressOf(s, best)) best = w;
  }
  return best;
}

function loseLife(s: FallingState, w: FallingWord, fb: Feedback, report: (id: string, ok: boolean) => void) {
  s.words = s.words.filter((x) => x.id !== w.id);
  s.combo = 0;
  s.lives -= 1;
  if (!s.misses.some((m) => m.id === w.entry.id)) s.misses.push(w.entry);
  s.feedback = fb;
  report(w.entry.id, false);
}

/**
 * The game state intentionally lives in a ref and is redrawn every frame:
 * this keeps the loop simple and free of stale closures.
 */
export function useFalling(
  pool: Entry[],
  weight: (e: Entry) => number,
  onResult: (id: string, ok: boolean) => void,
) {
  const g = useRef<FallingState>(initial());
  const [, force] = useReducer((n: number) => n + 1, 0);

  const poolRef = useRef(pool);
  const weightRef = useRef(weight);
  const resultRef = useRef(onResult);
  useEffect(() => {
    poolRef.current = pool;
    weightRef.current = weight;
    resultRef.current = onResult;
  });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();

    const spawn = () => {
      const s = g.current;
      const onScreen = new Set(s.words.map((w) => w.entry.id));
      const fresh = poolRef.current.filter((e) => !onScreen.has(e.id) && !s.recent.includes(e.id));
      const list = fresh.length ? fresh : poolRef.current;
      const entry = pickWeighted(list, weightRef.current);
      const correct = rand(entry.preps);
      const options = shuffle([correct, ...distractors(entry.preps, 2)]);

      let x = 3 + Math.random() * 58;
      for (let i = 0; i < 4 && Math.abs(x - s.lastX) < 18; i += 1) x = 3 + Math.random() * 58;
      s.lastX = x;

      const duration = Math.max(4200, 9500 - (s.level - 1) * 650);
      s.words.push({ id: s.nextId, entry, x, born: s.t, duration, options });
      s.nextId += 1;
      s.recent = [entry.id, ...s.recent].slice(0, 8);
      s.nextSpawn = s.t + duration * 0.36;
    };

    const tick = (now: number) => {
      const s = g.current;
      const dt = Math.min(now - last, 80);
      last = now;
      if (!s.paused && !s.feedback && !s.over) {
        s.t += dt;
        if (s.t >= s.nextSpawn) spawn();
        const missed = s.words.find((w) => s.t - w.born >= w.duration);
        if (missed) loseLife(s, missed, { entry: missed.entry, kind: 'miss' }, resultRef.current);
        force();
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const answer = useCallback((option: string) => {
    const s = g.current;
    if (s.paused || s.feedback || s.over) return;
    const target = targetOf(s);
    if (!target) return;

    if (target.entry.preps.includes(option)) {
      s.words = s.words.filter((w) => w.id !== target.id);
      s.combo += 1;
      s.bestCombo = Math.max(s.bestCombo, s.combo);
      s.score += 10 + Math.min(s.combo - 1, 10) * 2;
      s.solved += 1;
      s.level = 1 + Math.floor(s.solved / WORDS_PER_LEVEL);
      resultRef.current(target.entry.id, true);
    } else {
      loseLife(s, target, { entry: target.entry, kind: 'wrong', chosen: option }, resultRef.current);
    }
    force();
  }, []);

  const answerAt = useCallback(
    (index: number) => {
      const target = targetOf(g.current);
      const option = target?.options[index];
      if (option) answer(option);
    },
    [answer],
  );

  const dismiss = useCallback(() => {
    const s = g.current;
    if (!s.feedback) return;
    s.feedback = null;
    if (s.lives <= 0) s.over = true;
    force();
  }, []);

  const togglePause = useCallback(() => {
    const s = g.current;
    if (s.feedback || s.over) return;
    s.paused = !s.paused;
    force();
  }, []);

  return { state: g.current, answer, answerAt, dismiss, togglePause };
}
