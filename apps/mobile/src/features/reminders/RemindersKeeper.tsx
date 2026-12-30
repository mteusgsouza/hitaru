import type { ReminderKind } from '@hitaru/core';
import { type Href } from 'expo-router';
import { useContext, useEffect } from 'react';
import { AppState } from 'react-native';
import { onReminderOpened } from '@/di/reminders';
import { useServices } from '@/di/ServicesProvider';
import { openScreen } from '@/navigation/openScreen';
import { DataVersionContext } from '@/shared/dataVersion';

const SCREENS: Record<ReminderKind, Href> = { training: '/schedule', streak: '/', challenge: '/challenge' };

/**
 * Mantém os avisos em dia: refaz ao abrir, ao sair do app (com o que foi estudado) e quando chegam
 * mudanças de outro aparelho. E leva à tela certa quem toca num aviso.
 */
export function RemindersKeeper() {
  const { refreshReminders } = useServices();
  const version = useContext(DataVersionContext);

  useEffect(() => {
    // Uma falha aqui não atrapalha o uso; a próxima vez refaz tudo.
    const refresh = () => void refreshReminders.execute().catch((e: unknown) => console.warn('Lembretes:', e));
    refresh();
    const subscription = AppState.addEventListener('change', refresh);
    return () => subscription.remove();
    // `version` só dispara de novo.
  }, [refreshReminders, version]);

  useEffect(() => onReminderOpened((kind) => openScreen(SCREENS[kind])), []);
  return null;
}
