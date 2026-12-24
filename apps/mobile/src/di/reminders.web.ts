import type { ReminderKind, ReminderScheduler } from '@hitaru/core';

/** O navegador não agenda avisos com a página fechada: na web, os lembretes ficam para o celular. */
export const createReminderScheduler = (): ReminderScheduler => ({
  supported: false,
  permitted: async () => false,
  requestPermission: async () => false,
  replaceAll: async () => {},
});

export function onReminderOpened(open: (kind: ReminderKind) => void): () => void {
  void open;
  return () => {};
}
