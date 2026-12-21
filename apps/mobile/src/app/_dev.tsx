import { Button, Text, makeStyles, useTheme, useThemePreference } from '@hitaru/ui';
import { Redirect } from 'expo-router';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandStories } from '@/dev/BrandStories';
import { ControlStories } from '@/dev/ControlStories';
import { DataStories } from '@/dev/DataStories';

/** Vitrine do design system; só existe em desenvolvimento. */
export default function DevGallery() {
  const styles = useStyles();
  const [, setPreference] = useThemePreference();
  const next = useTheme().dark ? 'light' : 'dark';

  if (!__DEV__) return <Redirect href="/" />;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text variant="title">Componentes</Text>
        <Button title="Alternar tema" variant="secondary" onPress={() => setPreference(next)} />
        <BrandStories />
        <ControlStories />
        <DataStories />
      </ScrollView>
    </SafeAreaView>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1 },
  content: { padding: t.spacing(5), gap: t.spacing(5) },
}));
