import { useCallback, useState } from 'react';
import { errorMessage } from './useAsyncData';

/** Executa uma ação do usuário guardando o erro e o "ocupado". Devolve null se falhar. */
export function useAction() {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    try {
      const result = await action();
      setError(null);
      return result;
    } catch (e) {
      setError(errorMessage(e));
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);
  return { run, error, busy, clearError };
}
