import type { NoteFields } from '../cards/Note';

/** Porta para a voz japonesa do aparelho. Não há áudio gravado: quem fala é o sistema. */
export interface SpeechSynthesizer {
  /** Há uma voz em japonês instalada? */
  isAvailable(): Promise<boolean>;
  /** Termina quando a fala acaba ou é interrompida; falha se o aparelho não conseguir falar. */
  speak(text: string, options?: { slow?: boolean }): Promise<void>;
  stop(): void;
}

const MAX_WORD_CHARS = 8;
const isKana = (text: string) => /^[ぁ-ゖァ-ヶー\s]+$/.test(text);

/**
 * O que a voz deve dizer. Numa palavra, a leitura em kana evita que o kanji seja lido de outro
 * jeito; numa frase, o texto normal soa melhor (as partículas は e へ são lidas certo).
 */
export function spokenText({ expression, reading }: NoteFields): string {
  const word = [...expression].length <= MAX_WORD_CHARS && !/[。、！？!?]/.test(expression);
  return word && isKana(reading) ? reading.replace(/\s/g, '') : expression;
}
