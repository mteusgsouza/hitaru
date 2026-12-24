import { SEA_MOTION, SeaFlood } from '@hitaru/ui';
import { useEffect, useState, type ReactNode } from 'react';
import { Keyboard, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSize } from './useSize';

/** `sinking`: a água sobe sobre a tela de fora; `surfacing`: ela se desfaz sobre o app. */
type Phase = 'outside' | 'sinking' | 'surfacing' | 'inside';

/** O que vem depois de cada fase passageira, e quanto ela dura. */
const NEXT: Partial<Record<Phase, { phase: Phase; after: number }>> = {
  sinking: { phase: 'surfacing', after: SEA_MOTION.flood },
  surfacing: { phase: 'inside', after: SEA_MOTION.clear },
};

function useDive(open: boolean): Phase {
  const reduced = useReducedMotion();
  const [phase, setPhase] = useState<Phase>(open ? 'inside' : 'outside');
  if (open && phase === 'outside') setPhase(reduced ? 'inside' : 'sinking');
  if (!open && phase !== 'outside') setPhase('outside');

  // Contado em relógio, e não pelo fim da animação: com a aba escondida ela para, e a entrada não pode parar junto.
  useEffect(() => {
    const next = NEXT[phase];
    if (!next) return;
    const timer = setTimeout(() => setPhase(next.phase), next.after);
    return () => clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase === 'sinking') Keyboard.dismiss();
  }, [phase]);
  return phase;
}

interface DiveInProps {
  open: boolean;
  /** O que se vê enquanto não se pode entrar. `leaving` = a pessoa acabou de entrar. */
  outside: (leaving: boolean) => ReactNode;
  children: ReactNode;
}

/** Quem acaba de entrar mergulha no app. Quem já estava dentro ao abrir, ou pede menos movimento, passa direto. */
export function DiveIn({ open, outside, children }: DiveInProps) {
  const phase = useDive(open);
  const { size, onLayout } = useSize();
  const arrived = phase === 'surfacing' || phase === 'inside';
  return (
    <View style={{ flex: 1 }} onLayout={onLayout}>
      {arrived ? children : outside(phase === 'sinking')}
      {NEXT[phase] ? <SeaFlood {...size} clearing={arrived} /> : null}
    </View>
  );
}
