import type { Clock } from '@hitaru/core';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { createServices, type Adapters, type Services } from './container';

const ServicesContext = createContext<Services | null>(null);

interface ServicesProviderProps {
  /** Fábrica dos adaptadores: em testes, passe fakes. */
  createAdapters: () => Promise<Adapters>;
  /** Exibido enquanto os adaptadores inicializam (ex.: abrir o banco). */
  fallback?: ReactNode;
  /** Em testes, um relógio fixo. */
  clock?: Clock;
  children: ReactNode;
}

export function ServicesProvider({ createAdapters, fallback = null, clock, children }: ServicesProviderProps) {
  const [services, setServices] = useState<Services | null>(null);

  useEffect(() => {
    let active = true;
    createAdapters().then(
      (adapters) => active && setServices(createServices(adapters, clock)),
      // Sem banco não há app: entrega o erro ao error boundary em vez de ficar carregando.
      (error: unknown) =>
        active &&
        setServices(() => {
          throw error;
        }),
    );
    return () => {
      active = false;
    };
  }, [createAdapters, clock]);

  if (!services) return <>{fallback}</>;
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices precisa estar dentro de <ServicesProvider>.');
  return services;
}
