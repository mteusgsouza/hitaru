import { CARD_TEMPLATES, type CardTemplate } from '../cards/Card';
import type { NoteFields } from '../cards/Note';
import type { AnkiNoteType, AnkiTemplate } from './AnkiPackage';
import { cleanText, toHtml } from './text';

/** Fixo: o Anki reconhece o mesmo tipo de nota em todas as exportações. */
export const HITARU_NOTE_TYPE_ID = 1_766_361_600_000;

const BASIC = ['expression', 'reading', 'meaning'] as const;
/** Campos de `extra` com coluna própria; os demais vão juntos em `other`. */
const EXTRA = ['example', 'translation', 'segments', 'acceptedAnswers', 'distractors'] as const;
const OTHER = 'other';

/** Campo que diz se a nota tem o card daquele modo: sem ele o Anki criaria os que faltam. */
const marker = (mode: CardTemplate) => `use_${mode}`;

/** Modo criado depois: um tipo de nota já exportado sem ele continua sendo o nosso. */
const LATER_MODES: CardTemplate[] = ['listening'];

const FIELDS: string[] = [...BASIC, ...EXTRA, OTHER, ...CARD_TEMPLATES.map(marker)];

const FRONTS: Record<CardTemplate, string> = {
  recognition: '<div class="jp">{{expression}}</div>',
  recall: '{{meaning}}',
  writing: '<div class="hint">✍</div>{{meaning}}<br>{{reading}}',
  speaking: '<div class="hint">🗣</div>{{meaning}}',
  listening: '{{tts ja_JP:expression}}',
  building: '{{meaning}}<div class="jp hint">{{segments}} {{distractors}}</div>',
};

const BACK =
  '<div class="jp">{{expression}}</div><div>{{reading}}</div><hr id="answer">{{meaning}}' +
  '{{#example}}<div class="jp hint">{{example}}</div>{{translation}}{{/example}}';

/** O nome do modelo é o modo de estudo: é por ele que a importação o reconhece. */
const templateOf = (mode: CardTemplate): AnkiTemplate => ({
  name: mode,
  front: `{{#${marker(mode)}}}${FRONTS[mode]}{{/${marker(mode)}}}`,
  back: BACK,
});

export const hitaruNoteType: AnkiNoteType = {
  id: HITARU_NOTE_TYPE_ID,
  name: 'Hitaru',
  cloze: false,
  fields: FIELDS,
  templates: CARD_TEMPLATES.map(templateOf),
  css: '.card{font-family:sans-serif;font-size:20px;text-align:center}.jp{font-size:36px}.hint{font-size:20px;opacity:.7}',
};

const OWN_FIELDS = FIELDS.filter((f) => !LATER_MODES.map(marker).includes(f));

/** Pelos campos, e não pelo id: o Anki troca o id quando já existe outro igual. */
export const isHitaruNoteType = (type: AnkiNoteType) => OWN_FIELDS.every((f) => type.fields.includes(f));

export const ordOfMode = (mode: CardTemplate, type: AnkiNoteType = hitaruNoteType) =>
  type.templates.findIndex((t) => t.name === mode);

export function hitaruFields(
  { extra, ...basic }: NoteFields,
  modes: CardTemplate[],
  type: AnkiNoteType = hitaruNoteType,
): string[] {
  const known = new Set<string>(EXTRA);
  const other = Object.entries(extra).filter(([key]) => !known.has(key));
  const values: Record<string, string> = {
    ...Object.fromEntries(EXTRA.map((key) => [key, extra[key] ?? ''])),
    ...basic,
    [OTHER]: other.length > 0 ? JSON.stringify(Object.fromEntries(other)) : '',
    ...Object.fromEntries(CARD_TEMPLATES.map((mode) => [marker(mode), modes.includes(mode) ? '1' : ''])),
  };
  return type.fields.map((name) => toHtml(values[name] ?? ''));
}

function parseOther(text: string): Record<string, string> {
  try {
    return text ? (JSON.parse(text) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function fieldsFromHitaru(type: AnkiNoteType, raw: string[]): NoteFields {
  const value = (name: string) => cleanText(raw[type.fields.indexOf(name)] ?? '');
  const extra = Object.fromEntries(EXTRA.map((key) => [key, value(key)]).filter(([, text]) => text));
  return {
    expression: value('expression'),
    reading: value('reading'),
    meaning: value('meaning'),
    extra: { ...extra, ...parseOther(value(OTHER)) },
  };
}
