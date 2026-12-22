# Präp-Matters

Practice game for German verbs, nouns and adjectives with prepositions.
React + Vite + TypeScript + SCSS. Progress is stored in `localStorage`.

## Run

```bash
npm install
npm run dev      # regenerates the JSON, then starts Vite
npm run build    # type check + production build
```

## Game modes

| Mode | Idea |
| --- | --- |
| Wortregen | Words fall from the top, pick the right preposition + case from three options (keys 1/2/3, P = pause) |
| Außenseiter | A preposition is given, three of four words fit, find the odd one out |
| Alle Treffer | Six words, two or three fit the preposition, select all of them |
| Wortfamilie | Verb, noun and adjective of one family, assign the right prepositions to each |

Words you get wrong come back more often. Distractors are chosen to be confusable:
same preposition with the other case first (`an + A` vs `an + D`), then prepositions from the same
confusion group (`auf / an / in / über`, `von / vor / aus`, ...).
Anything the table does not list for a word counts as wrong.

## Data

`data/source.txt` is the single source of truth (one table row per line):

```text
Verb | Nomen | Adjektiv | Präposition+Kasus (separated by /) | family | | note
```

`npm run data` turns it into `src/data/words.json`. Rows with the same word are merged
(e.g. `sich freuen` -> `auf+A, über+A, an+D`). To add words, add lines to `source.txt`.
Word families are free-form keys in the 5th column.
Chinese glosses are maintained only in `data/zh.json`; `data/source.txt` contains no Chinese
translations.

Corrections to the original table are marked in the note column:
`sich erkundigen über + A`, `inspirieren`, `sich konfrontieren`.

## Design

All colours, fonts and spacing are CSS variables in `src/styles/_tokens.scss`.

## Note on the data

The repository includes a supplied word/preposition dataset. Data provenance and
redistribution rights should be reviewed before making a public release. For public use,
replace `data/source.txt` with appropriately licensed or original material.
