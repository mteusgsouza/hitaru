const LOCK_NAME = 'hitaru-db';

let ready: Promise<void> | null = null;

/** Pede a trava e a mantém enquanto a aba existir; o navegador a solta quando a aba fecha. */
function acquire(onBusy: () => void): Promise<void> {
  return new Promise((resolve) => {
    const hold = () => {
      resolve();
      return new Promise<never>(() => {});
    };
    void navigator.locks.request(LOCK_NAME, { ifAvailable: true }, (lock) => {
      if (lock) return hold();
      // Ocupado: avisa e entra na fila; continua sozinho quando a outra aba fechar.
      onBusy();
      void navigator.locks.request(LOCK_NAME, hold);
      return undefined;
    });
  });
}

/** O SQLite da web só aceita uma aba com o arquivo aberto. */
export function holdDatabaseTab(onReady: () => void, onBusy: () => void): void {
  // Navegador sem Web Locks: segue direto; se o banco não abrir, a tela de erro explica.
  if (typeof navigator === 'undefined' || !navigator.locks) return onReady();
  ready ??= acquire(onBusy);
  void ready.then(onReady);
}
