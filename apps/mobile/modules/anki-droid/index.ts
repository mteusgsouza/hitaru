import type { AnkiDroidBridge } from '@hitaru/anki-io';
import { requireOptionalNativeModule } from 'expo';

interface NativeAnkiDroid extends Omit<AnkiDroidBridge, 'requestPermission'> {
  requestPermission(): Promise<{ granted: boolean }>;
}

/** null no Expo Go, no iOS e na web, onde o módulo nativo não existe. */
export function loadAnkiDroid(): AnkiDroidBridge | null {
  const native = requireOptionalNativeModule<NativeAnkiDroid>('AnkiDroid');
  if (!native) return null;
  return {
    isInstalled: () => native.isInstalled(),
    requestPermission: async () => (await native.requestPermission()).granted,
    answerCard: (noteId, ord, ease, timeMs) => native.answerCard(noteId, ord, ease, timeMs),
  };
}
