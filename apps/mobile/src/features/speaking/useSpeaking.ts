import { gradeSpeech, type NoteFields, type SpeechFailure, type SpeechGrade } from '@hitaru/core';
import { useEffect, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';

interface SpeakingState {
  listening: boolean;
  grade: SpeechGrade | null;
  failure: SpeechFailure | null;
  revealed: boolean;
}

const IDLE: SpeakingState = { listening: false, grade: null, failure: null, revealed: false };

/** Uma resposta falada. Sem reconhecimento no aparelho, resta ver a resposta e se avaliar. */
export function useSpeaking(fields: NoteFields) {
  const { speech } = useServices();
  const [state, setState] = useState(IDLE);

  // Sair do card no meio da fala fecha o microfone.
  useEffect(() => () => speech.stop(), [speech]);

  const listen = async () => {
    setState({ ...IDLE, listening: true });
    const outcome = await speech.listen().catch(() => ({ failure: 'failed' as const }));
    setState((s) => {
      const next = { ...s, listening: false };
      return 'heard' in outcome ? { ...next, grade: gradeSpeech(outcome.heard, fields) } : { ...next, failure: outcome.failure };
    });
  };

  return {
    ...state,
    available: speech.isAvailable(),
    /** Acertou ou pediu para ver: hora de se avaliar. */
    answered: state.revealed || !!state.grade?.match,
    toggleMic: () => (state.listening ? speech.stop() : void listen()),
    reveal: () => {
      if (state.listening) speech.stop();
      setState((s) => ({ ...s, revealed: true }));
    },
  };
}
