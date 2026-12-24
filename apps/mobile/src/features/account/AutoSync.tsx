import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { useServices } from '@/di/ServicesProvider';
import { DataVersionContext } from '@/shared/dataVersion';

const INTERVAL_MS = 5 * 60_000;

/**
 * Sincroniza ao abrir, ao sair e voltar ao app e, com ele aberto, de tempos em tempos.
 * Falhas ficam em silêncio: a próxima tentativa envia tudo, e a tela da conta mostra o erro.
 */
export function AutoSync({ children }: { children: ReactNode }) {
  const { syncProgress } = useServices();
  const [version, setVersion] = useState(0);

  const sync = useCallback(async () => {
    const result = await syncProgress.execute().catch(() => null);
    if (result && result.received > 0) setVersion((v) => v + 1);
  }, [syncProgress]);

  useEffect(() => {
    void sync();
    const subscription = AppState.addEventListener('change', () => void sync());
    const timer = setInterval(() => void sync(), INTERVAL_MS);
    return () => {
      subscription.remove();
      clearInterval(timer);
    };
  }, [sync]);

  return <DataVersionContext.Provider value={version}>{children}</DataVersionContext.Provider>;
}
