import type { ModeCount } from './DeckOverview';

const SECONDS_PER_REVIEW = 12;
const SECONDS_PER_NEW = 30;

/** Minutos previstos para uma fila de cards. */
export const estimatedMinutes = ({ reviews, newCards }: ModeCount): number =>
  Math.ceil((reviews * SECONDS_PER_REVIEW + newCards * SECONDS_PER_NEW) / 60);
