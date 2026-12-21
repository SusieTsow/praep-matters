import { prepLabel } from '../game/format';
import type { Summary } from '../types';
import { PosTag } from './EntryDetails';

const TITLES: Record<Summary['mode'], string> = {
  falling: 'Falling Words',
  odd: 'Odd One Out',
  multi: 'All Matches',
  family: 'Word Family',
};

interface Props {
  summary: Summary;
  best?: number;
  onAgain: () => void;
  onMenu: () => void;
}

export function SummaryScreen({ summary, best, onAgain, onMenu }: Props) {
  const { mode, score, total, extra, misses } = summary;
  return (
    <div className="screen summary">
      <header>
        <p className="summary__kicker">{TITLES[mode]}</p>
        <h1 className="summary__score">
          {score}
          {total !== undefined && <span> / {total}</span>}
        </h1>
        {extra && <p className="summary__extra">{extra}</p>}
        {best !== undefined && <p className="summary__extra">Best: {best}</p>}
      </header>

      {misses.length > 0 ? (
        <section className="summary__misses">
          <h2>To review ({misses.length})</h2>
          <ul>
            {misses.map((e) => (
              <li key={e.id}>
                <PosTag pos={e.pos} />
                <span className="summary__lemma">{e.lemma}</span>
                <span className="summary__preps">{e.preps.map(prepLabel).join(' · ')}</span>
                {e.zh && <span className="summary__zh">{e.zh}</span>}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <p className="summary__clean">No mistakes. Perfect.</p>
      )}

      <div className="summary__actions">
        <button type="button" className="btn btn--primary" onClick={onAgain}>
          Play again
        </button>
        <button type="button" className="btn" onClick={onMenu}>
          Menu
        </button>
      </div>
    </div>
  );
}
