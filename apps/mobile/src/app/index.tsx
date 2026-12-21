import { Button, Surface, Text, makeStyles, useTheme, useThemePreference } from '@hitaru/ui';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Placeholder: as telas reais virão depois da aprovação do mock. */
export default function Index() {
  const styles = useStyles();
  const [, setPreference] = useThemePreference();
  const next = useTheme().dark ? 'light' : 'dark';

  return (
    <SafeAreaView style={styles.root}>
      <Surface tone="inverse" style={styles.card}>
        <Text variant="kanji" color="onInverse">記憶</Text>
        <Text variant="title" color="onInverse">Hitaru</Text>
        <Text color="onInverse">Esqueleto pronto. Telas em construção.</Text>
      </Surface>
      <Button title={`Usar tema ${next === 'dark' ? 'escuro' : 'claro'}`} variant="secondary" onPress={() => setPreference(next)} />
    </SafeAreaView>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, padding: t.spacing(5), gap: t.spacing(4), justifyContent: 'center' },
  card: { gap: t.spacing(2), alignItems: 'flex-start' },
}));
