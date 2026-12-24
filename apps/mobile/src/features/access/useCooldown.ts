import { useCallback, useEffect, useState } from 'react';

/** O servidor recusa outro e-mail para o mesmo endereço antes disso. */
export const RESEND_SECONDS = 60;

/** Espera entre um envio de código e outro. */
export function useCooldown() {
  const [seconds, setSeconds] = useState(0);
  const waiting = seconds > 0;

  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [waiting]);

  return { seconds, start: useCallback(() => setSeconds(RESEND_SECONDS), []) };
}
