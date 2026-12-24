import { SUN_HIDDEN } from '@hitaru/ui';
import { useState } from 'react';
import type { AccessStep } from './useSteps';

/** Onde está o sol na cena do acesso. */
export interface Sun {
  /** Quanto ele afundou. */
  sunk: number;
  /** Ainda vai nascer. */
  sunrise: boolean;
}

/** O sol afunda conforme a pessoa avança. */
const SUNK: Record<AccessStep, number> = { welcome: 0.12, signUp: 0.1, signIn: 0.1, forgot: 0.35, confirm: 0.65, reset: 0.65 };

/** Nasce só na chegada: quem volta às boas-vindas já o encontra no lugar. */
export function useSun(step: AccessStep, leaving: boolean): Sun {
  const [sunrise, setSunrise] = useState(step === 'welcome');
  if (sunrise && step !== 'welcome') setSunrise(false);
  return { sunk: leaving ? SUN_HIDDEN : SUNK[step], sunrise };
}
