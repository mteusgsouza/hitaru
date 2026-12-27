import type { JlptLevel } from '../profile/Goal';
import type { MockExamId } from '../shared/ids';
import type { JlptSection } from './sections';

/** A audição usa a voz do aparelho: sem voz em japonês, a seção não entra. */
export const EXAM_SECTIONS = ['language', 'grammar', 'reading', 'listening'] as const satisfies readonly JlptSection[];
export type ExamSection = (typeof EXAM_SECTIONS)[number];

/** O que a questão pede; o texto da pergunta fica por conta da tela. */
export type QuestionKind = 'reading-of' | 'meaning-of' | 'synonym-of' | 'fill-blank' | 'translation-of' | 'heard-meaning';

export interface ExamQuestion {
  section: ExamSection;
  kind: QuestionKind;
  /** Texto em japonês; em 'fill-blank' a lacuna é `BLANK` (`grammarGap.ts`). Em 'heard-meaning' é para tocar, não mostrar. */
  prompt: string;
  /** Tradução de apoio, quando a frase sozinha seria ambígua. */
  support: string | null;
  options: string[];
  answer: number;
}

export interface MockExam {
  level: JlptLevel;
  questions: ExamQuestion[];
  durationMs: number;
}

export interface SectionScore {
  section: ExamSection;
  correct: number;
  total: number;
}

export interface MockExamResult {
  id: MockExamId;
  level: JlptLevel;
  takenAt: Date;
  /** Tempo gasto; null nos simulados de antes de a duração ser gravada. */
  durationMs: number | null;
  scores: SectionScore[];
}

const SECONDS: Record<ExamSection, number> = { language: 45, grammar: 60, reading: 90, listening: 60 };

export const examDuration = (questions: ExamQuestion[]): number =>
  questions.reduce((sum, q) => sum + SECONDS[q.section] * 1000, 0);

/** Sem resposta (null ou tempo esgotado) conta como erro. */
export function gradeExam(questions: ExamQuestion[], answers: readonly (number | null | undefined)[]): SectionScore[] {
  return EXAM_SECTIONS.flatMap((section) => {
    const graded = questions.flatMap((q, i) => (q.section === section ? [q.answer === answers[i]] : []));
    return graded.length > 0 ? [{ section, correct: graded.filter(Boolean).length, total: graded.length }] : [];
  });
}

/** Fração de acertos no simulado inteiro. */
export function examScore(scores: SectionScore[]): number {
  const total = scores.reduce((sum, s) => sum + s.total, 0);
  return total === 0 ? 0 : scores.reduce((sum, s) => sum + s.correct, 0) / total;
}

export interface MockExamRepository {
  save(result: MockExamResult): Promise<void>;
  /** Do mais recente para o mais antigo. */
  findByLevel(level: JlptLevel): Promise<MockExamResult[]>;
  /** De todos os níveis, na mesma ordem. */
  findAll(): Promise<MockExamResult[]>;
}
