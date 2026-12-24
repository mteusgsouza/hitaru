import { Reveal, type Motion } from '@hitaru/ui';
import { useNavigationState } from 'expo-router/react-navigation';
import { useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { enterMotion, returnMotion } from './pageMotion';

interface PageTransitionProps {
  route: { key: string; name: string };
  navigation: {
    getState: () => { index: number; routes: readonly { key: string; name: string }[] };
    addListener: (type: 'blur', listener: () => void) => () => void;
  };
  children: ReactNode;
}

export type PageLayout = (props: PageTransitionProps) => ReactElement;

/**
 * Transição de tela da web. O Stack de lá esconde a tela coberta com `display: none`, e o navegador
 * recomeça a animação CSS de quem volta a aparecer: basta deixar o movimento de volta pronto enquanto
 * ela está escondida.
 */
export function PageTransition({ route, navigation, children }: PageTransitionProps) {
  // A primeira tela não vem de lugar nenhum: quem a revela é a abertura do app.
  const first = useNavigationState((state) => state.routes[0]?.key === route.key);
  const [motion, setMotion] = useState<Motion | null>(first ? null : enterMotion(route.name));

  useEffect(
    () =>
      navigation.addListener('blur', () => {
        const { index, routes } = navigation.getState();
        const top = routes[index];
        if (top && top.key !== route.key) setMotion(returnMotion(top.name));
      }),
    [navigation, route.key],
  );

  return (
    <Reveal motion={motion} style={styles.page}>
      {children}
    </Reveal>
  );
}

const styles = StyleSheet.create({ page: { flex: 1 } });
