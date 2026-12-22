import { ENTRIES } from "../data";
import { POS_LABEL } from "../game/format";
import { useTheme } from "../hooks/useTheme";
import type { Mode, Pos, Settings, StatsData } from "../types";

interface MenuProps {
  settings: Settings;
  onSettings: (s: Settings) => void;
  stats: StatsData;
  mistakeCount: number;
  onStart: (mode: Mode) => void;
  onReset: () => void;
}

const MODES: { id: Mode; title: string; text: string }[] = [
  {
    id: "falling",
    title: "Falling Words",
    text: "Words fall from the top. Choose the matching preposition and case below before each word reaches the bottom.",
  },
  {
    id: "odd",
    title: "Odd One Out",
    text: "A preposition is given. Three words match and one does not. Find it before time runs out.",
  },
  {
    id: "multi",
    title: "All Matches",
    text: "Six words: two or three match the preposition. Select all correct words and avoid incorrect ones.",
  },
  {
    id: "family",
    title: "Word Family",
    text: "A verb, noun, and adjective in the same family often use different prepositions. Assign them correctly.",
  },
];

const POS_LIST: Pos[] = ["verb", "noun", "adj"];

export function Menu({
  settings,
  onSettings,
  stats,
  mistakeCount,
  onStart,
  onReset,
}: MenuProps) {
  const { theme, toggleTheme } = useTheme();
  const actionLabel =
    theme === "dark" ? "Zum hellen Design wechseln" : "Zum dunklen Design wechseln";
  const secure = ENTRIES.filter(
    (e) => (stats.byId[e.id]?.streak ?? 0) >= 3,
  ).length;
  const noPos = !POS_LIST.some((p) => settings.pos[p]);
  const canMistakes = mistakeCount >= 5;

  const togglePos = (p: Pos) =>
    onSettings({
      ...settings,
      pos: { ...settings.pos, [p]: !settings.pos[p] },
    });

  return (
    <div className="screen menu">
      <header className="menu__head">
        <button
          type="button"
          className="btn btn--ghost theme-toggle"
          onClick={toggleTheme}
          aria-label={actionLabel}
          title={actionLabel}
        >
          {theme === "dark" ? (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="5" />
              <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1" />
              </g>
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          )}
        </button>
        <h1 className="menu__title">Präp-Matters</h1>
        <p className="menu__sub">
          Verbs, nouns, and adjectives with prepositions
        </p>
        <p className="menu__progress">
          <b>{secure}</b> of {ENTRIES.length} words mastered (three correct
          answers in a row)
        </p>
      </header>

      <section className="menu__settings" aria-label="Settings">
        <fieldset>
          <legend>Parts of speech</legend>
          {POS_LIST.map((p) => (
            <label key={p} className="check">
              <input
                type="checkbox"
                checked={settings.pos[p]}
                onChange={() => togglePos(p)}
              />
              {POS_LABEL[p]}
            </label>
          ))}
        </fieldset>
        <label className={`check${canMistakes ? "" : " is-disabled"}`}>
          <input
            type="checkbox"
            disabled={!canMistakes}
            checked={settings.mistakesOnly && canMistakes}
            onChange={() =>
              onSettings({ ...settings, mistakesOnly: !settings.mistakesOnly })
            }
          />
          Repeat mistakes only ({mistakeCount}
          {canMistakes ? "" : ", 5 required"})
        </label>
      </section>

      <section className="menu__modes">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            className="mode-card"
            disabled={noPos}
            onClick={() => onStart(m.id)}
          >
            <span className="mode-card__title">{m.title}</span>
            <span className="mode-card__text">{m.text}</span>
            {stats.best[m.id] !== undefined && (
              <span className="mode-card__best">Best: {stats.best[m.id]}</span>
            )}
          </button>
        ))}
      </section>

      <footer className="menu__foot">
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            if (window.confirm("Delete all progress on this device?"))
              onReset();
          }}
        >
          Reset progress
        </button>
      </footer>
    </div>
  );
}
