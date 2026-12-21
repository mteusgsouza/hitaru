import { useEffect, useState, type ReactNode } from 'react';
import { BootMessage } from './BootMessage';

interface TabGateProps {
  /** Chama `onReady` quando o banco está livre e `onBusy` enquanto outra aba o usa. */
  hold: (onReady: () => void, onBusy: () => void) => void;
  children: ReactNode;
}

export function TabGate({ hold, children }: TabGateProps) {
  const [state, setState] = useState<'waiting' | 'busy' | 'ready'>('waiting');

  useEffect(() => {
    let active = true;
    hold(
      () => active && setState('ready'),
      () => active && setState('busy'),
    );
    return () => {
      active = false;
    };
  }, [hold]);

  if (state === 'ready') return <>{children}</>;
  if (state === 'waiting') return null;
  return (
    <BootMessage
      title="O Hitaru já está aberto em outra aba"
      message="Para proteger seu progresso, o app funciona em uma aba por vez. Feche a outra e esta continua sozinha."
    />
  );
}
