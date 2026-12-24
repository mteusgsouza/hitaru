import { DomainError } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { errorMessage } from './useAsyncData';

interface Failure {
  message: string;
  /** O `code` do DomainError, para a tela saber de qual campo é o problema. */
  code: string | null;
}

/** Executa uma ação do usuário guardando o erro e o "ocupado". Devolve null se falhar. */
export function useAction() {
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    setBusy(true);
    try {
      const result = await action();
      setFailure(null);
      return result;
    } catch (e) {
      setFailure({ message: errorMessage(e), code: e instanceof DomainError ? e.code : null });
      return null;
    } finally {
      setBusy(false);
    }
  }, []);

  const clearError = useCallback(() => setFailure(null), []);
  return { run, error: failure?.message ?? null, errorCode: failure?.code ?? null, busy, clearError };
}
