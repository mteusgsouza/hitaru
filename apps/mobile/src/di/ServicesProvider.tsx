import type { Clock } from '@hitaru/core';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Adapters } from './adapters';
import { createServices, type Services } from './container';

const ServicesContext = createContext<Services | null>(null);

interface ServicesProviderProps {
  /** Fábrica dos adaptadores: em testes, passe fakes. */
  createAdapters: () => Promise<Adapters>;
  /** Exibido enquanto os adaptadores inicializam (ex.: abrir o banco). */
  fallback?: ReactNode;
  /** Exibido se os adaptadores falharem; sem ele, o erro sobe para o error boundary. */
  errorFallback?: ReactNode;
  /** Em testes, um relógio fixo. */
  clock?: Clock;
  children: ReactNode;
}

export function ServicesProvider({ createAdapters, fallback = null, errorFallback, clock, children }: ServicesProviderProps) {
  const [services, setServices] = useState<Services | null>(null);
  const [failure, setFailure] = useState<{ error: unknown } | null>(null);

  useEffect(() => {
    let active = true;
    createAdapters().then(
      (adapters) => active && setServices(createServices(adapters, clock)),
      (error: unknown) => {
        console.warn('Falha ao abrir os dados do app:', error);
        if (active) setFailure({ error });
      },
    );
    return () => {
      active = false;
    };
  }, [createAdapters, clock]);

  if (failure) {
    // Sem banco não há app: avisa em vez de ficar carregando para sempre.
    if (!errorFallback) throw failure.error;
    return <>{errorFallback}</>;
  }
  if (!services) return <>{fallback}</>;
  return <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>;
}

export function useServices(): Services {
  const services = useContext(ServicesContext);
  if (!services) throw new Error('useServices precisa estar dentro de <ServicesProvider>.');
  return services;
}
