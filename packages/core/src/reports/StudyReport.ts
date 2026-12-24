import type { CardTemplate } from '../cards/Card';
import type { ImmersionKind } from '../immersion/ImmersionEntry';
import type { MockExamResult } from '../jlpt/MockExam';
import type { Range } from '../profile/evolution';
import type { TimeTotals } from './activity';
import type { BucketUnit, ReportSpan } from './periods';

export interface ReportTotals extends TimeTotals {
  activeDays: number;
}

export interface WorkTime {
  title: string;
  kind: ImmersionKind;
  minutes: number;
}

/** Quantos registros de cada nível de compreensão; os sem resposta ficam de fora. */
export interface ComprehensionCount extends Range {
  most: number;
  some: number;
  little: number;
}

export interface ImmersionReport {
  entries: number;
  /** Do que tomou mais tempo ao que tomou menos. */
  byKind: { kind: ImmersionKind; minutes: number }[];
  works: WorkTime[];
  comprehension: ComprehensionCount[];
  phrases: number;
}

/** Números de um modo só: nunca some com os de outro. */
export interface ModeReport {
  template: CardTemplate;
  timeMs: number;
  answers: number;
  newCards: number;
  /** Dominados pela primeira vez no período. */
  mastered: number;
  retention: number | null;
  bars: { start: Date; end: Date; answers: number }[];
}

export interface SteadinessReport {
  current: number;
  longest: number;
  /** Média por dia, de domingo (0) a sábado (6), contando os dias sem atividade. */
  byWeekday: number[];
  /** Tempo de cards em cada faixa de 4 horas: o diário não guarda a hora em que a obra foi vista. */
  byHour: { from: number; timeMs: number }[];
}

export interface StudyReport {
  /** O período até hoje. */
  span: ReportSpan;
  unit: BucketUnit;
  totals: ReportTotals;
  compared: { span: ReportSpan; totals: ReportTotals };
  immersion: ImmersionReport;
  /** Modos que a pessoa já estudou alguma vez. */
  templates: CardTemplate[];
  /** null = nunca respondeu um card. */
  study: ModeReport | null;
  steadiness: SteadinessReport;
  /** Do mais antigo para o mais recente. */
  exams: MockExamResult[];
}
