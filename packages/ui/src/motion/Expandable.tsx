import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { CSS_EASE_OUT, DURATIONS } from './motions';

export interface ExpandableProps {
  open: boolean;
  children: ReactNode;
}

/** Abre e fecha um conteúdo: o que vem abaixo desliza até o novo lugar, em vez de pular. Fechado, ele não existe na tela. */
export function Expandable({ open, children }: ExpandableProps) {
  const reduced = useReducedMotion();
  const duration = reduced ? 0 : DURATIONS.enter;
  const present = usePresence(open, duration);
  return present ? (
    <Drawer open={open} duration={duration}>
      {children}
    </Drawer>
  ) : null;
}

/** Continua verdadeiro até o fim da animação de fechar. */
function usePresence(open: boolean, duration: number): boolean {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  useEffect(() => {
    if (open) return;
    const timer = setTimeout(() => setPresent(false), duration);
    return () => clearTimeout(timer);
  }, [open, duration]);
  return present;
}

/** Nasce com altura zero e segue a do conteúdo, também quando ele cresce depois de aberto. */
function Drawer({ open, duration, children }: ExpandableProps & { duration: number }) {
  const [height, setHeight] = useState(0);
  return (
    <Animated.View style={[styles.window, { height: open ? height : 0, transitionDuration: duration }]}>
      <View style={styles.content} onLayout={(event) => setHeight(event.nativeEvent.layout.height)}>
        {children}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  window: { overflow: 'hidden', transitionProperty: 'height', transitionTimingFunction: CSS_EASE_OUT } as ViewStyle,
  // Fora do fluxo, para ter a altura inteira mesmo com a janela ainda fechada.
  content: { position: 'absolute', top: 0, left: 0, right: 0 },
});
