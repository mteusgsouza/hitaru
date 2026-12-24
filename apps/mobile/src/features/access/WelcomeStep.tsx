import { Button, SeaScene, Text, TextLink, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Sun } from './useSun';
import type { Size } from './useSize';
import type { AccessState } from './useAccess';

/** Altura do texto e dos botões, que ficam dentro d'água. */
const COPY_HEIGHT = 330;
/** Céu que a marca precisa. Com o celular deitado não sobra, e ela sai. */
const BRAND_SKY = 100;

/** O convite, igual nas boas-vindas do celular e ao lado do formulário nas janelas largas. */
export function Slogan() {
  const styles = useStyles();
  return (
    <View style={styles.slogan}>
      <Text variant="display" color="onSea" accessibilityRole="header">
        {'Mergulhe\nno japonês.'}
      </Text>
      <Text color="onSeaMuted">Um pouco de imersão todo dia, com cards e exercícios de apoio.</Text>
    </View>
  );
}

interface WelcomeProps {
  access: AccessState;
  onGuest?: () => void;
}

/** Celular: a cena ocupa a tela toda. */
export function WelcomeStep({ access, onGuest, size, sunk, sunrise }: WelcomeProps & Sun & { size: Size }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  // Em telas baixas o mar sobe, para o texto nunca cair sobre o céu.
  const horizon = Math.max(0, Math.min(size.height * 0.49, size.height - insets.bottom - COPY_HEIGHT));
  return (
    <View style={styles.root}>
      <SeaScene {...size} horizon={horizon} radius={Math.min(104, size.width * 0.27)} sunX={size.width / 2} sunk={sunk} sunrise={sunrise} />
      <View style={[styles.brand, { paddingTop: insets.top + 28 }]}>
        {horizon - insets.top >= BRAND_SKY ? <BrandName /> : null}
      </View>
      <View style={[styles.copy, { paddingBottom: insets.bottom + 28 }]}>
        <Slogan />
        <View style={styles.actions}>
          <Button title="Criar conta" size="compact" variant="sea" trailingIcon="arrowRight" onPress={() => access.push('signUp')} />
          <Button title="Entrar" size="compact" variant="seaOutline" onPress={() => access.push('signIn')} />
        </View>
        {onGuest ? <TextLink title="Continuar sem conta" color="onSeaMuted" onPress={onGuest} /> : null}
      </View>
    </View>
  );
}

/** Janela larga: a cena já está ao lado. */
export function WelcomePanel({ access, onGuest }: WelcomeProps) {
  const styles = useStyles();
  return (
    <>
      <BrandName />
      <Text color="textMuted">Crie uma conta para guardar seu progresso e continuar em qualquer aparelho.</Text>
      <View style={styles.actions}>
        <Button title="Criar conta" size="compact" trailingIcon="arrowRight" onPress={() => access.push('signUp')} />
        <Button title="Entrar" size="compact" variant="secondary" onPress={() => access.push('signIn')} />
      </View>
      {onGuest ? <TextLink title="Continuar sem conta" onPress={onGuest} /> : null}
    </>
  );
}

function BrandName() {
  const styles = useStyles();
  return (
    <View style={styles.name}>
      <Text variant="heading">Hitaru</Text>
      <Text variant="glyph" color="accent">
        浸る
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'space-between', overflow: 'hidden' },
  brand: { alignItems: 'center' },
  name: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(1.5) },
  copy: { width: '100%', maxWidth: 520, alignSelf: 'center', paddingHorizontal: t.spacing(7), gap: t.spacing(3) },
  slogan: { gap: t.spacing(2.5) },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2.5), marginTop: t.spacing(2) },
}));
