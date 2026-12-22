import { useEffect, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';

/** Milissegundos até `deadline`, atualizados a cada segundo; null = parado. */
export function useCountdown(deadline: number | null): number {
  const { clock } = useServices();
  const [, tick] = useState(0);

  useEffect(() => {
    if (deadline === null) return;
    const timer = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  return deadline === null ? 0 : Math.max(0, deadline - clock.now().getTime());
}
