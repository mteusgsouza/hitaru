import type { CardTemplate } from '../cards/Card';
import type { ImmersionRepository } from '../immersion/repositories';
import { JLPT_LEVELS, type JlptLevel } from '../profile/Goal';
import {
  estimateSkill,
  levelAfter,
  overallLevel,
  readinessFor,
  type SkillArea,
  type SkillEstimate,
} from '../profile/SkillEstimate';
import { immersionHours, masteredCounts, type LibraryDeps } from '../profile/skillCounts';

const AREAS: SkillArea[] = ['vocabulary', 'kanji', 'grammar', 'reading', 'listening', 'speaking'];

export interface JlptReadiness {
  skills: SkillEstimate[];
  level: JlptLevel | null;
  next: JlptLevel | null;
  /** 0 a 1 rumo a `next`. */
  progress: number;
  /** Prontidão (0 a 1) para cada prova. */
  byLevel: Record<JlptLevel, number>;
}

export type EstimateJlptReadinessDeps = LibraryDeps & { immersion: ImmersionRepository };

/** Estimativas por área, só com dados reais, no modo de estudo pedido. */
export class EstimateJlptReadiness {
  constructor(private readonly deps: EstimateJlptReadinessDeps) {}

  async execute(template: CardTemplate): Promise<JlptReadiness> {
    const [mastered, entries] = await Promise.all([
      masteredCounts(this.deps, template),
      this.deps.immersion.findAll(),
    ]);
    const counts = { ...mastered, ...immersionHours(entries) };
    const level = overallLevel(counts);
    const next = levelAfter(level);
    const shares = JLPT_LEVELS.map((l) => [l, readinessFor(l, counts)]);
    const byLevel = Object.fromEntries(shares) as Record<JlptLevel, number>;
    return {
      skills: AREAS.map((area) => estimateSkill(area, area === 'speaking' ? null : counts[area])),
      level,
      next,
      progress: next ? byLevel[next] : 1,
      byLevel,
    };
  }
}
