import type { CardTemplate, Evolution, EvolutionPeriod, ProfileSummary } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

export interface ProfileData {
  summary: ProfileSummary;
  evolution: Evolution;
}

/** Resumo e evolução do modo escolhido (as métricas de modos diferentes não se somam). */
export function useProfile() {
  const { getProfileSummary, getEvolution } = useServices();
  const [picked, setPicked] = useState<CardTemplate | undefined>(undefined);
  const [period, setPeriod] = useState<EvolutionPeriod>('month');

  const load = useCallback(async (): Promise<ProfileData> => {
    const summary = await getProfileSummary.execute(picked);
    const evolution = await getEvolution.execute({ period, template: summary.template });
    return { summary, evolution };
  }, [getProfileSummary, getEvolution, picked, period]);

  const { data, error } = useAsyncData(load);
  return { data, error, period, pickMode: setPicked, pickPeriod: setPeriod };
}
