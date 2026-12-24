import { EXAM_SECTIONS, JLPT_LEVELS, examScore, type JlptLevel, type MockExamResult } from '@hitaru/core';
import { percent } from './format';
import { SECTION_LABELS } from './jlptLabels';

export const examLevels = (exams: MockExamResult[]): JlptLevel[] =>
  JLPT_LEVELS.filter((level) => exams.some((e) => e.level === level));

export const examDay = ({ takenAt }: MockExamResult) => `${takenAt.getDate()}/${takenAt.getMonth() + 1}`;

export interface ExamRow {
  label: string;
  values: string[];
}

/** Acertos por seção, uma coluna por simulado; seção que não caiu fica com travessão. */
export function examRows(exams: MockExamResult[]): { header: string[]; sections: ExamRow[]; total: ExamRow } {
  const sections = EXAM_SECTIONS.filter((s) => exams.some((e) => e.scores.some((score) => score.section === s)));
  return {
    header: exams.map(examDay),
    sections: sections.map((section) => ({
      label: SECTION_LABELS[section].pt,
      values: exams.map((e) => {
        const score = e.scores.find((s) => s.section === section);
        return score && score.total > 0 ? percent(score.correct / score.total) : '—';
      }),
    })),
    total: { label: 'Total', values: exams.map((e) => percent(examScore(e.scores))) },
  };
}
