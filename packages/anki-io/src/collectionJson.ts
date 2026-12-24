import type { AnkiDeck, AnkiNoteType } from '@hitaru/core';

/** Textos padrão do Anki para LaTeX: o importador exige que existam. */
const LATEX_PRE =
  '\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n' +
  '\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n';
const LATEX_POST = '\\end{document}';

const byId = <T extends { id: number }, J>(items: T[], json: (item: T) => J) =>
  JSON.stringify(Object.fromEntries(items.map((item) => [item.id, json(item)])));

function modelJson(type: AnkiNoteType, mod: number): Record<string, unknown> {
  return {
    mod,
    sortf: 0,
    did: null,
    latexPre: LATEX_PRE,
    latexPost: LATEX_POST,
    latexsvg: false,
    req: type.templates.map((_, i) => [i, 'any', [0]]),
    tags: [],
    vers: [],
    flds: type.fields.map((name, ord) => ({ name, ord, sticky: false, rtl: false, font: 'Arial', size: 20, media: [] })),
    tmpls: type.templates.map(({ name, front, back }, ord) => ({
      name, ord, qfmt: front, afmt: back, bqfmt: '', bafmt: '', did: null, bfont: '', bsize: 0,
    })),
    css: type.css,
    ...type.source,
    id: type.id,
    name: type.name,
    type: type.cloze ? 1 : 0,
    usn: -1,
  };
}

export const modelsJson = (types: AnkiNoteType[], mod: number) => byId(types, (t) => modelJson(t, mod));

/** Os decks pais e o "Default" (id 1) precisam existir. */
export function decksJson(decks: AnkiDeck[], mod: number): string {
  const all = decks.some((d) => d.id === 1) ? decks : [{ id: 1, name: 'Default' }, ...decks];
  return byId(all, ({ id, name }) => ({
    id, name, mod, usn: -1, desc: '', dyn: 0, conf: 1, collapsed: false, browserCollapsed: false, extendNew: 0, extendRev: 0,
    newToday: [0, 0], revToday: [0, 0], lrnToday: [0, 0], timeToday: [0, 0],
  }));
}

export const optionsJson = JSON.stringify({
  1: {
    id: 1, mod: 0, name: 'Default', usn: 0, maxTaken: 60, autoplay: true, timer: 0, replayq: true, dyn: false,
    new: { bury: false, delays: [1, 10], initialFactor: 2500, ints: [1, 4, 0], order: 1, perDay: 20 },
    rev: { bury: false, ease4: 1.3, ivlFct: 1, maxIvl: 36_500, perDay: 200, hardFactor: 1.2 },
    lapse: { delays: [10], leechAction: 1, leechFails: 8, minInt: 1, mult: 0 },
  },
});

export const configJson = (creationOffset: number) =>
  JSON.stringify({
    activeDecks: [1], curDeck: 1, curModel: null, newSpread: 0, collapseTime: 1200, timeLim: 0, estTimes: true, dueCounts: true,
    nextPos: 1, sortType: 'noteFld', sortBackwards: false, addToCur: true, dayLearnFirst: false,
    schedVer: 2, sched2021: true, rollover: 4, creationOffset,
  });

/** Schema 11, lido por todas as versões do Anki e pelo AnkiDroid. */
export const SCHEMA_11 = `
CREATE TABLE col (
  id integer PRIMARY KEY, crt integer NOT NULL, mod integer NOT NULL, scm integer NOT NULL, ver integer NOT NULL,
  dty integer NOT NULL, usn integer NOT NULL, ls integer NOT NULL, conf text NOT NULL, models text NOT NULL,
  decks text NOT NULL, dconf text NOT NULL, tags text NOT NULL
);
CREATE TABLE notes (
  id integer PRIMARY KEY, guid text NOT NULL, mid integer NOT NULL, mod integer NOT NULL, usn integer NOT NULL,
  tags text NOT NULL, flds text NOT NULL, sfld integer NOT NULL, csum integer NOT NULL, flags integer NOT NULL, data text NOT NULL
);
CREATE TABLE cards (
  id integer PRIMARY KEY, nid integer NOT NULL, did integer NOT NULL, ord integer NOT NULL, mod integer NOT NULL,
  usn integer NOT NULL, type integer NOT NULL, queue integer NOT NULL, due integer NOT NULL, ivl integer NOT NULL,
  factor integer NOT NULL, reps integer NOT NULL, lapses integer NOT NULL, left integer NOT NULL, odue integer NOT NULL,
  odid integer NOT NULL, flags integer NOT NULL, data text NOT NULL
);
CREATE TABLE revlog (
  id integer PRIMARY KEY, cid integer NOT NULL, usn integer NOT NULL, ease integer NOT NULL, ivl integer NOT NULL,
  lastIvl integer NOT NULL, factor integer NOT NULL, time integer NOT NULL, type integer NOT NULL
);
CREATE TABLE graves (usn integer NOT NULL, oid integer NOT NULL, type integer NOT NULL);
CREATE INDEX ix_notes_usn ON notes (usn);
CREATE INDEX ix_notes_csum ON notes (csum);
CREATE INDEX ix_cards_usn ON cards (usn);
CREATE INDEX ix_cards_nid ON cards (nid);
CREATE INDEX ix_cards_sched ON cards (did, queue, due);
CREATE INDEX ix_revlog_usn ON revlog (usn);
CREATE INDEX ix_revlog_cid ON revlog (cid);
`;
