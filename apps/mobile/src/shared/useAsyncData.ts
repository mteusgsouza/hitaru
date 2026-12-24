import { useFocusEffect } from 'expo-router';
import { useCallback, useContext, useRef, useState } from 'react';
import { DataVersionContext } from './dataVersion';

export interface AsyncData<T> {
  data: T | null;
  error: string | null;
  reload: () => Promise<void>;
}

export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : 'Algo deu errado.');

/**
 * Carrega dados e recarrega quando a tela volta ao foco (as abas continuam montadas) ou quando
 * o sync traz novidades.
 * `load` precisa ser estável (useCallback).
 */
export function useAsyncData<T>(load: () => Promise<T>): AsyncData<T> {
  const [state, setState] = useState<{ data: T | null; error: string | null }>({ data: null, error: null });
  const latest = useRef(0);
  const version = useContext(DataVersionContext);

  const reload = useCallback(async () => {
    const request = ++latest.current;
    try {
      const data = await load();
      if (request === latest.current) setState({ data, error: null });
    } catch (e) {
      if (request === latest.current) setState((s) => ({ ...s, error: errorMessage(e) }));
    }
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void reload();
      // `version` só dispara a recarga.
    }, [reload, version]),
  );

  return { ...state, reload };
}
