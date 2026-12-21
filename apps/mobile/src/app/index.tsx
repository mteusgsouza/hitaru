import { Button, HitaruLogo, Surface, Text, makeStyles, useTheme, useThemePreference } from '@hitaru/ui';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

/** Placeholder: as telas reais chegam na etapa 02. */
export default function Index() {
  const styles = useStyles();
  const [, setPreference] = useThemePreference();
  const next = useTheme().dark ? 'light' : 'dark';

  return (
    <SafeAreaView style={styles.root}>
      <Surface tone="inverse" style={styles.card}>
        <HitaruLogo size={72} />
        <Text variant="title" color="onInverse">Hitaru</Text>
        <Text color="onInverse">Mergulhe no japonês. Telas em construção.</Text>
      </Surface>
      <Button
        title={`Usar tema ${next === 'dark' ? 'escuro' : 'claro'}`}
        variant="secondary"
        onPress={() => setPreference(next)}
      />
      {__DEV__ ? <Button title="Ver componentes" variant="ghost" onPress={() => router.push('/_dev')} /> : null}
    </SafeAreaView>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, padding: t.spacing(5), gap: t.spacing(4), justifyContent: 'center' },
  card: { gap: t.spacing(2), alignItems: 'flex-start' },
}));
