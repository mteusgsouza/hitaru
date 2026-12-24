import type { SpeechFailure, SpeechOutcome, SpeechRecognizer } from '@hitaru/core';
import type { ExpoSpeechRecognitionModule as Module } from 'expo-speech-recognition';
import { isDesktop } from './isDesktop';

type SpeechModule = typeof Module;

const FAILURES: Record<string, SpeechFailure> = {
  'not-allowed': 'denied',
  'service-not-allowed': 'unavailable',
  'language-not-supported': 'unavailable',
  'no-speech': 'silence',
  'speech-timeout': 'silence',
  aborted: 'silence',
};

/** Android, iOS (dev build) e navegadores com Web Speech. */
class ExpoSpeechRecognizer implements SpeechRecognizer {
  /** Muda a cada `listen`/`stop`: um pedido de permissão antigo não abre o microfone depois. */
  private session = 0;

  constructor(private readonly module: SpeechModule) {}

  isAvailable = () => this.module.isRecognitionAvailable();

  async listen(): Promise<SpeechOutcome> {
    const session = ++this.session;
    const { granted } = await this.module.requestPermissionsAsync();
    if (!granted) return { failure: 'denied' };
    return session === this.session ? this.capture() : { failure: 'silence' };
  }

  stop() {
    this.session++;
    this.module.stop();
  }

  private capture(): Promise<SpeechOutcome> {
    return new Promise((resolve) => {
      let outcome: SpeechOutcome = { failure: 'silence' };
      const listeners = [
        this.module.addListener('result', ({ results }) => {
          const heard = results.map((r) => r.transcript).filter(Boolean);
          if (heard.length > 0) outcome = { heard };
        }),
        this.module.addListener('error', ({ error }) => {
          if (!('heard' in outcome)) outcome = { failure: FAILURES[error] ?? 'failed' };
        }),
        this.module.addListener('end', () => {
          listeners.forEach((l) => l.remove());
          resolve(outcome);
        }),
      ];
      this.module.start({ lang: 'ja-JP', interimResults: false, continuous: false, maxAlternatives: 5 });
    });
  }
}

const unavailable: SpeechRecognizer = {
  isAvailable: () => false,
  listen: async () => ({ failure: 'unavailable' }),
  stop: () => {},
};

/**
 * No Expo Go o módulo nativo não existe e o import falha: o modo Falar vira autoavaliação.
 * No desktop também: a janela do Tauri anuncia o reconhecimento de fala, mas ele não funciona lá.
 */
export async function createSpeechRecognizer(): Promise<SpeechRecognizer> {
  if (isDesktop()) return unavailable;
  try {
    const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
    return new ExpoSpeechRecognizer(ExpoSpeechRecognitionModule);
  } catch {
    return unavailable;
  }
}
