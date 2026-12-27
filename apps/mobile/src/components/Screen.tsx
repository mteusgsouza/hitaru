import { makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { Platform, ScrollView, View, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

export interface ScreenProps {
  children: ReactNode;
  /** Área fixa embaixo (botões de ação). */
  footer?: ReactNode;
  /** Telas fora das abas precisam também da borda inferior. */
  edges?: Edge[];
  /** Desligue enquanto o dedo desenha, para a tela não rolar junto. */
  scrollEnabled?: boolean;
  /** Coluna larga, para telas que põem blocos lado a lado no desktop. */
  wide?: boolean;
}

/**
 * No navegador, o lugar da barra de rolagem fica sempre guardado, dos dois lados: senão a tela inteira andaria para o
 * lado quando o conteúdo passasse a rolar. Onde a barra flutua sobre a página (celular), não muda nada.
 */
const SCROLLBAR = Platform.OS === 'web' ? ({ scrollbarGutter: 'stable both-edges' } as ViewStyle) : null;

/** Moldura das telas: área segura, rolagem e largura de leitura na web. */
export function Screen({ children, footer, edges = ['top'], scrollEnabled = true, wide = false }: ScreenProps) {
  const styles = useStyles();
  return (
    <SafeAreaView edges={edges} style={styles.root}>
      <ScrollView style={SCROLLBAR} scrollEnabled={scrollEnabled} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.column, wide && styles.wide]}>{children}</View>
      </ScrollView>
      {footer ? (
        <View style={styles.footer}>
          <View style={styles.footerColumn}>{footer}</View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background },
  scroll: { flexGrow: 1, alignItems: 'center', padding: t.spacing(5) },
  column: { width: '100%', maxWidth: 560, gap: t.spacing(4), flexGrow: 1 },
  wide: { maxWidth: 1080 },
  footer: { alignItems: 'center', paddingHorizontal: t.spacing(5), paddingVertical: t.spacing(3), borderTopWidth: 1, borderTopColor: t.colors.border },
  footerColumn: { width: '100%', maxWidth: 560, gap: t.spacing(2) },
}));
