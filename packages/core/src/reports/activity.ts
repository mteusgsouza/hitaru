import { CARD_TEMPLATES, type CardTemplate } from '../cards/Card';
import type { CapturedPhrase } from '../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../immersion/ImmersionEntry';
import type { ChallengeRepository, ImmersionRepository } from '../immersion/repositories';
import type { ChallengeSentence } from '../immersion/WeeklyChallenge';
import type { MockExamRepository, MockExamResult } from '../jlpt/MockExam';
import type { Range } from '../profile/evolution';
import type { ReviewLog, ReviewLogRepository } from '../review/ReviewLog';
import { dayKey } from './days';

/** Teto por resposta: um card esquecido aberto não infla as horas. Vale só na leitura. */
export const MAX_ANSWER_MS = 60_000;
const MINUTE = 60_000;

export const cappedDuration = (log: Pick<ReviewLog, 'durationMs'>): number =>
  Math.min(MAX_ANSWER_MS, Math.max(0, log.durationMs));

/** O que conta como dia ativo e aparece no calendário. */
export const ACTIVITY_KINDS = ['cards', 'diary', 'exam', 'challenge'] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export interface ActivityHistory {
  logs: ReviewLog[];
  entries: ImmersionEntry[];
  exams: MockExamResult[];
  sentences: ChallengeSentence[];
}

export interface ActivityDeps {
  reviewLogs: ReviewLogRepository;
  immersion: ImmersionRepository;
  exams: MockExamRepository;
  challenges: ChallengeRepository;
}

/** Tudo o que a pessoa fez no intervalo, em todos os modos e tipos. */
export async function loadActivity(deps: ActivityDeps, range: Range): Promise<ActivityHistory> {
  const [logs, entries, exams, challenges] = await Promise.all([
    deps.reviewLogs.listSince(range.start, range.end),
    deps.immersion.findAll(),
    deps.exams.findAll(),
    deps.challenges.findAll(),
  ]);
  return activityWithin(range, { logs, entries, exams, sentences: challenges.flatMap((c) => c.sentences) });
}

export function activityWithin({ start, end }: Range, history: ActivityHistory): ActivityHistory {
  const inside = (date: Date) => date >= start && date < end;
  return {
    logs: history.logs.filter((l) => inside(l.reviewedAt)),
    entries: history.entries.filter((e) => inside(e.consumedAt)),
    exams: history.exams.filter((e) => inside(e.takenAt)),
    sentences: history.sentences.filter((s) => inside(s.writtenAt)),
  };
}

export interface ActivityMoments {
  /** Ao menos um instante de cada dia ativo, desde o começo. */
  dates: Date[];
  /** Modos com ao menos uma resposta, na ordem de exibição. */
  templates: CardTemplate[];
}

/** Quando houve atividade: base única da sequência em Hoje, no Perfil, nos avisos e nos relatórios. */
export async function loadMoments(deps: ActivityDeps): Promise<ActivityMoments> {
  const [studied, entries, exams, challenges] = await Promise.all([
    deps.reviewLogs.studyMoments(),
    deps.immersion.findAll(),
    deps.exams.findAll(),
    deps.challenges.findAll(),
  ]);
  const present = new Set(studied.map((m) => m.template));
  return {
    dates: [
      ...studied.map((m) => m.at),
      ...entries.map((e) => e.consumedAt),
      ...exams.map((e) => e.takenAt),
      ...challenges.flatMap((c) => c.sentences).map((s) => s.writtenAt),
    ],
    templates: CARD_TEMPLATES.filter((t) => present.has(t)),
  };
}

export interface TimeTotals {
  cardsMs: number;
  immersionMs: number;
  /** Só simulados com duração gravada. */
  examsMs: number;
  totalMs: number;
}

const sum = <T>(items: T[], valueOf: (item: T) => number) => items.reduce((total, item) => total + valueOf(item), 0);

export function timeTotals({ logs, entries, exams }: ActivityHistory): TimeTotals {
  const cardsMs = sum(logs, cappedDuration);
  const immersionMs = sum(entries, (e) => e.minutes * MINUTE);
  const examsMs = sum(exams, (e) => e.durationMs ?? 0);
  return { cardsMs, immersionMs, examsMs, totalMs: cardsMs + immersionMs + examsMs };
}

export function activityKinds({ logs, entries, exams, sentences }: ActivityHistory): ActivityKind[] {
  const present = { cards: logs.length, diary: entries.length, exam: exams.length, challenge: sentences.length };
  return ACTIVITY_KINDS.filter((kind) => present[kind] > 0);
}

/** O histórico separado por dia local. */
export function activityByDay(history: ActivityHistory): Map<number, ActivityHistory> {
  const days = new Map<number, ActivityHistory>();
  const at = (date: Date) => {
    const key = dayKey(date);
    const day = days.get(key) ?? { logs: [], entries: [], exams: [], sentences: [] };
    days.set(key, day);
    return day;
  };
  history.logs.forEach((l) => at(l.reviewedAt).logs.push(l));
  history.entries.forEach((e) => at(e.consumedAt).entries.push(e));
  history.exams.forEach((e) => at(e.takenAt).exams.push(e));
  history.sentences.forEach((s) => at(s.writtenAt).sentences.push(s));
  return days;
}

/** Frases capturadas aparecem junto do registro a que pertencem, no dia dele. */
export function phrasesOf(entries: ImmersionEntry[], phrases: CapturedPhrase[]): CapturedPhrase[] {
  const ids = new Set(entries.map((e) => e.id));
  return phrases.filter((p) => ids.has(p.entryId));
}
