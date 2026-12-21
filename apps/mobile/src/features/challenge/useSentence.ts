import type { Correction } from '@hitaru/core';
import { useState } from 'react';
import { useAction } from '@/shared/useAction';
import type { ChallengeState } from './useChallenge';

/** A frase sendo escrita num dos desafios. */
export function useSentence({ submitter, reload }: ChallengeState, position: number) {
  const [text, setText] = useState('');
  const [correction, setCorrection] = useState<Correction | null>(null);
  const action = useAction();

  /** Mudar o texto invalida a correção mostrada. */
  const type = (value: string) => {
    setText(value);
    setCorrection(null);
  };

  const check = () => action.run(async () => setCorrection(await submitter.check(text)));

  const accept = (sentence: string) =>
    action.run(async () => {
      await submitter.accept(position, sentence);
      type('');
      await reload();
    });

  return { text, type, correction, check, accept, busy: action.busy, error: action.error };
}
