import type { CardTemplate } from '../cards/Card';
import type { ImmersionKind } from '../immersion/ImmersionEntry';
import { cappedDuration, type ActivityHistory, type ActivityKind } from './activity';
import { dayKey } from './days';

/** Os textos do arquivo ficam por conta de quem o entrega ao usuário. */
export interface CsvLabels {
  /** data, tipo, modo ou mídia, título, minutos, respostas, acertos. */
  columns: readonly string[];
  kinds: Record<ActivityKind, string>;
  templates: Record<CardTemplate, string>;
  media: Record<ImmersionKind, string>;
}

/** Uma linha: cards somados por dia, deck e modo; o resto, um registro por linha. */
interface ActivityRow {
  at: Date;
  kind: ActivityKind;
  detail: string;
  title: string;
  minutes: number | null;
  answers?: number;
  correct?: number;
}

const MINUTE = 60_000;
/** Marca de UTF-8: sem ela, o Excel troca os acentos. */
const BOM = '\uFEFF';
/** O Excel em português separa colunas por ponto e vírgula. */
const SEPARATOR = ';';

function cardRows({ logs }: ActivityHistory, titleOf: (deckId: string) => string, labels: CsvLabels): ActivityRow[] {
  const groups = new Map<string, ActivityRow & { answers: number; correct: number; minutes: number }>();
  for (const log of logs) {
    const key = `${dayKey(log.reviewedAt)}/${log.deckId}/${log.template}`;
    const row = groups.get(key) ?? {
      at: log.reviewedAt, kind: 'cards', detail: labels.templates[log.template], title: titleOf(log.deckId),
      minutes: 0, answers: 0, correct: 0,
    };
    row.minutes += cappedDuration(log) / MINUTE;
    row.answers += 1;
    if (log.rating !== 'again') row.correct += 1;
    groups.set(key, row);
  }
  return [...groups.values()];
}

function otherRows({ entries, exams, sentences }: ActivityHistory, labels: CsvLabels): ActivityRow[] {
  return [
    ...entries.map((e): ActivityRow => ({
      at: e.consumedAt, kind: 'diary', detail: labels.media[e.kind], title: e.title, minutes: e.minutes,
    })),
    ...exams.map((e): ActivityRow => ({
      at: e.takenAt, kind: 'exam', detail: '', title: e.level,
      minutes: e.durationMs === null ? null : e.durationMs / MINUTE,
      answers: e.scores.reduce((sum, s) => sum + s.total, 0),
      correct: e.scores.reduce((sum, s) => sum + s.correct, 0),
    })),
    ...sentences.map((s): ActivityRow => ({
      at: s.writtenAt, kind: 'challenge', detail: '', title: s.text, minutes: null,
    })),
  ];
}

const two = (n: number) => String(n).padStart(2, '0');
export const isoDay = (d: Date) => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;

/** Uma casa decimal, com vírgula. */
const decimal = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

/** Texto que a planilha executaria como fórmula ganha um apóstrofo na frente. */
const harmless = (text: string) => (/^\s*[=+\-@\t\r]/.test(text) ? `'${text}` : text);

const quoted = (text: string) => (/[";\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

const textCell = (text: string) => quoted(harmless(text));

function lineOf(row: ActivityRow, labels: CsvLabels): string {
  return [
    isoDay(row.at),
    textCell(labels.kinds[row.kind]),
    textCell(row.detail),
    textCell(row.title),
    row.minutes === null ? '' : decimal(row.minutes),
    String(row.answers ?? ''),
    String(row.correct ?? ''),
  ].join(SEPARATOR);
}

export function activityCsv(history: ActivityHistory, titleOf: (deckId: string) => string, labels: CsvLabels): string {
  const rows = [...cardRows(history, titleOf, labels), ...otherRows(history, labels)];
  rows.sort((a, b) => a.at.getTime() - b.at.getTime());
  const lines = [labels.columns.map(textCell).join(SEPARATOR), ...rows.map((row) => lineOf(row, labels))];
  return `${BOM}${lines.join('\r\n')}\r\n`;
}
