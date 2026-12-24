import { useState, type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { Motion } from './motions';
import { Reveal } from './Reveal';

export interface StepTransitionProps {
  /** Identifica o passo na tela; ao mudar, o conteúdo novo entra animado. */
  step: string;
  /** Lugar do passo no caminho: diz se a pessoa avançou, voltou ou trocou de opção. */
  position: number;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Troca os passos de um fluxo na mesma tela: avançar vem da direita, voltar vem da esquerda. */
export function StepTransition({ step, position, children, style }: StepTransitionProps) {
  const [shown, setShown] = useState<{ step: string; position: number; motion: Motion | null }>({ step, position, motion: null });
  if (shown.step !== step) setShown({ step, position, motion: stepMotion(shown.position, position) });
  return (
    <Reveal key={step} motion={shown.motion} style={style}>
      {children}
    </Reveal>
  );
}

export function stepMotion(from: number, to: number): Motion {
  if (from === to) return 'fade';
  return to > from ? 'forward' : 'back';
}
