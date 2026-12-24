import { IconButton, Reveal, SeaScene, makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Slogan } from './WelcomeStep';
import type { Sun } from './useSun';
import type { Size } from './useSize';

interface AccessLayoutProps extends Sun {
  children: ReactNode;
  size: Size;
  onBack?: () => void;
}

/** Celular: uma faixa da cena no topo e o formulário numa folha por cima. */
export function SheetLayout({ children, size, sunk, sunrise, onBack }: AccessLayoutProps) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const sheetTop = insets.top + 112;
  return (
    <View style={styles.root}>
      <SeaScene width={size.width} height={sheetTop + 40} horizon={insets.top + 68} radius={40} sunX={size.width - 90}
        sunk={sunk} sunrise={sunrise} />
      <View style={[styles.back, { top: insets.top + 8 }]}>{onBack ? <IconButton icon="previous" label="Voltar" onPress={onBack} /> : null}</View>
      <Reveal motion="sheet" style={[styles.sheet, { marginTop: sheetTop }]}>
        {/* Ele mede a posição dentro da folha: a distância até o topo da tela precisa ser dita. */}
        <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={sheetTop} style={styles.keyboard}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + 24 }]}>
            <View style={styles.form}>{children}</View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Reveal>
    </View>
  );
}

const SCENE_SHARE = 0.55;

/** Janela larga: a cena de um lado e o formulário do outro. */
export function SplitLayout({ children, size, sunk, sunrise, onBack }: AccessLayoutProps) {
  const styles = useStyles();
  const width = size.width * SCENE_SHARE;
  return (
    <View style={[styles.root, styles.split]}>
      <View style={[styles.scene, { width }]}>
        <SeaScene width={width} height={size.height} horizon={size.height * 0.48} radius={120} sunX={width / 2}
          sunk={sunk} sunrise={sunrise} />
        <Slogan />
      </View>
      <ScrollView style={styles.panel} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.centered}>
        <View style={styles.form}>
          {onBack ? <IconButton icon="previous" label="Voltar" onPress={onBack} /> : null}
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, backgroundColor: t.colors.background, overflow: 'hidden' },
  back: { position: 'absolute', left: t.spacing(4) },
  sheet: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: t.colors.background,
    borderTopLeftRadius: t.radii.xl,
    borderTopRightRadius: t.radii.xl,
  },
  keyboard: { flex: 1 },
  scroll: { flexGrow: 1, alignItems: 'center', padding: t.spacing(6) },
  form: { width: '100%', maxWidth: 400, gap: t.spacing(4) },
  split: { flexDirection: 'row' },
  scene: { justifyContent: 'flex-end', padding: t.spacing(12) },
  panel: { flex: 1 },
  centered: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: t.spacing(8) },
}));
