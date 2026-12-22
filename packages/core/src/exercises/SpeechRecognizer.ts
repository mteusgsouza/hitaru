/** Por que não deu para ouvir. 'silence' = nada reconhecido; não é erro do usuário. */
export type SpeechFailure = 'denied' | 'unavailable' | 'silence' | 'failed';

export type SpeechOutcome = { heard: string[] } | { failure: SpeechFailure };

/** Porta de reconhecimento de fala em japonês (nativo no celular, Web Speech na web). */
export interface SpeechRecognizer {
  isAvailable(): boolean;
  /** Ouve uma resposta e devolve as transcrições possíveis, da mais para a menos provável. */
  listen(): Promise<SpeechOutcome>;
  /** Encerra a escuta: `listen` termina com o que já foi ouvido. */
  stop(): void;
}
