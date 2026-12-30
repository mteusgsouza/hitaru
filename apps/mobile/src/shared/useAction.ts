import { DomainError } from '@hitaru/core';
import { useCallback, useRef, useState } from 'react';
import { errorMessage } from './useAsyncData';

interface Failure {
  message: string;
  /** O `code` do DomainError, para a tela saber de qual campo é o problema. */
  code: string | null;
}

interface ActionOptions {
  /** Escolhas em sequência (configurações): cada toque vale, mesmo com o anterior em andamento. */
  overlap?: boolean;
}

/**
 * Executa uma ação do usuário guardando o erro e o "ocupado". Devolve null se falhar.
 * Um toque repetido durante a ação não faz nada: `busy` só desliga o botão no próximo desenho da tela, tarde demais
 * para dois toques rápidos, que salvariam duas vezes.
 */
export function useAction({ overlap = false }: ActionOptions = {}) {
  const running = useRef(false);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | null> => {
    if (running.current && !overlap) return null;
    running.current = true;
    setBusy(true);
    try {
      const result = await action();
      setFailure(null);
      return result;
    } catch (e) {
      setFailure({ message: errorMessage(e), code: e instanceof DomainError ? e.code : null });
      return null;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, [overlap]);

  const clearError = useCallback(() => setFailure(null), []);
  return { run, error: failure?.message ?? null, errorCode: failure?.code ?? null, busy, clearError };
}
