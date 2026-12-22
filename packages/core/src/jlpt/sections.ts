import type { JlptLevel } from '../profile/Goal';
import { SKILL_REFERENCE, type MeasuredArea, type SkillEstimate } from '../profile/SkillEstimate';

export const JLPT_SECTIONS = ['language', 'grammar', 'reading', 'listening'] as const;
/** 語彙・漢字, 文法, 読解 e 聴解. */
export type JlptSection = (typeof JLPT_SECTIONS)[number];

const AREAS: Record<JlptSection, MeasuredArea[]> = {
  language: ['vocabulary', 'kanji'],
  grammar: ['grammar'],
  reading: ['reading'],
  listening: ['listening'],
};

export interface SectionReadiness {
  section: JlptSection;
  /** 0 a 1 do que o nível pede. */
  readiness: number;
}

/** Quanto de cada seção do nível já está coberto. */
export function sectionReadiness(level: JlptLevel, skills: SkillEstimate[]): SectionReadiness[] {
  const share = (area: MeasuredArea) =>
    Math.min(1, (skills.find((s) => s.area === area)?.value ?? 0) / SKILL_REFERENCE[area][level]);
  return JLPT_SECTIONS.map((section) => {
    const shares = AREAS[section].map(share);
    return { section, readiness: shares.reduce((sum, s) => sum + s, 0) / shares.length };
  });
}

/** A seção mais atrasada; null quando não há diferença entre elas (nada estudado ou tudo pronto). */
export function weakestSection(sections: SectionReadiness[]): JlptSection | null {
  const sorted = [...sections].sort((a, b) => a.readiness - b.readiness);
  const [first, last] = [sorted[0], sorted[sorted.length - 1]];
  return first && last && first.readiness < last.readiness ? first.section : null;
}
