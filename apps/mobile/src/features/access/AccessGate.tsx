import type { Access } from '@hitaru/core';
import { router } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import { ScreenStatus } from '@/components/ScreenStatus';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage } from '@/shared/useAsyncData';
import { AccessScreen } from './AccessScreen';
import { DiveIn } from './DiveIn';
import { RecheckContext } from './recheckAccess';

/** Só mostra o app a quem pode usá-lo: quem entrou numa conta ou, onde é permitido, escolheu seguir sem ela. */
export function AccessGate({ children }: { children: ReactNode }) {
  const { getAccess } = useServices();
  const [access, setAccess] = useState<Access | null>(null);
  const [error, setError] = useState<string | null>(null);
  const open = useRef(false);
  /** Escolheu seguir sem conta agora; ainda falta responder o nível, que é o que fica gravado. */
  const choseGuest = useRef(false);

  const show = useCallback((checked: Access) => {
    const next = { ...checked, open: checked.open || (checked.guest && choseGuest.current) };
    // Quem entrar de novo começa em Hoje, e não na tela de onde saiu.
    if (open.current && !next.open) router.replace('/');
    open.current = next.open;
    setAccess(next);
  }, []);
  const recheck = useCallback(
    () => getAccess.execute().then(show, (e: unknown) => setError(errorMessage(e))),
    [getAccess, show],
  );

  useEffect(() => {
    void recheck();
    // A sessão pode ter caído (senha trocada em outro aparelho). Aqui só fecha: quem abre é `onSignedIn`.
    const subscription = AppState.addEventListener('change', () => void (open.current && recheck()));
    return () => subscription.remove();
  }, [recheck]);

  const enterAsGuest = () => {
    choseGuest.current = true;
    if (access) show(access);
  };

  if (error || !access) return <ScreenStatus error={error} />;
  const outside = (leaving: boolean) => (
    <AccessScreen onSignedIn={recheck} carriesProgress={access.carriesProgress} leaving={leaving}
      onGuest={access.guest ? enterAsGuest : undefined} />
  );
  return (
    <DiveIn open={access.open} outside={outside}>
      <RecheckContext.Provider value={recheck}>{children}</RecheckContext.Provider>
    </DiveIn>
  );
}
