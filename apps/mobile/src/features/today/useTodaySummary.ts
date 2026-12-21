import type { Agenda, CardTemplate, ModeSummary, TodaySummary } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAsyncData } from '@/shared/useAsyncData';

export interface TodayData {
  summary: TodaySummary;
  agenda: Agenda;
  now: Date;
}

export function useTodaySummary() {
  const { getTodaySummary, getAgenda, clock } = useServices();
  const [picked, setPicked] = useState<CardTemplate | null>(null);

  const load = useCallback(async (): Promise<TodayData> => {
    const [summary, agenda] = await Promise.all([getTodaySummary.execute(), getAgenda.execute()]);
    return { summary, agenda, now: clock.now() };
  }, [getTodaySummary, getAgenda, clock]);
  const { data, error } = useAsyncData(load);

  const modes = data?.summary.modes ?? [];
  const mode: ModeSummary | null = modes.find((m) => m.template === picked) ?? modes[0] ?? null;
  return { data, error, mode, pickMode: setPicked };
}
