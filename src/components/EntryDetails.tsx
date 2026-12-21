import { FAMILIES } from '../data';
import { POS_LABEL, prepLabel } from '../game/format';
import type { Entry } from '../types';

export function PosTag({ pos }: { pos: Entry['pos'] }) {
  return <span className={`pos-tag pos-tag--${pos}`}>{POS_LABEL[pos]}</span>;
}

/** All prepositions valid for a word according to the table, plus its note and word family. */
export function EntryDetails({ entry }: { entry: Entry }) {
  const kin = entry.family ? (FAMILIES.get(entry.family) ?? []).filter((e) => e.id !== entry.id) : [];

  return (
    <div className="details">
      <p className="details__preps">{entry.preps.map(prepLabel).join('   ·   ')}</p>
      {entry.zh && <p className="details__zh">{entry.zh}</p>}
      {entry.note && <p className="details__note">{entry.note}</p>}
      {kin.length > 0 && (
        <ul className="details__kin">
          {kin.map((k) => (
            <li key={k.id}>
              <span className="details__kin-word">{k.lemma}</span>
              <span className="details__kin-preps">{k.preps.map(prepLabel).join(' · ')}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
