import type { SpeechSynthesizer } from '@hitaru/core';
import * as Speech from 'expo-speech';

const LANGUAGE = 'ja-JP';
const SLOW_RATE = 0.6;
/** Alguns navegadores nunca respondem quando não têm nenhuma voz. */
const VOICES_TIMEOUT_MS = 2000;

const noVoices = () => new Promise<Speech.Voice[]>((resolve) => setTimeout(() => resolve([]), VOICES_TIMEOUT_MS));

async function findJapanese(): Promise<boolean> {
  try {
    const voices = await Promise.race([Speech.getAvailableVoicesAsync(), noVoices()]);
    return voices.some((v) => /^(ja|jpn)\b/i.test(v.language.replace('_', '-')));
  } catch {
    return false;
  }
}

/** Voz do sistema no Android e no iOS, Web Speech na web e no desktop. */
export function createSpeechSynthesizer(): SpeechSynthesizer {
  let japanese: Promise<boolean> | null = null;
  return {
    // Sem voz agora, pergunta de novo na próxima: ela pode ser instalada com o app aberto.
    isAvailable: async () => {
      japanese ??= findJapanese();
      const found = await japanese;
      if (!found) japanese = null;
      return found;
    },
    speak: async (text, { slow = false } = {}) => {
      await Speech.stop();
      await new Promise<void>((resolve, reject) => {
        Speech.speak(text, {
          language: LANGUAGE,
          rate: slow ? SLOW_RATE : 1,
          onDone: () => resolve(),
          onStopped: () => resolve(),
          onError: (error) => reject(error ?? new Error('A voz falhou.')),
        });
      });
    },
    stop: () => void Speech.stop(),
  };
}
