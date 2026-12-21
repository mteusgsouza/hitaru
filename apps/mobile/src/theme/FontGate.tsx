import { HitaruLoader, makeStyles } from '@hitaru/ui';
import { useFonts } from 'expo-font';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { appFonts } from './appFonts';

/** Segura a interface até as fontes carregarem; se falharem, segue com a fonte do sistema. */
export function FontGate({ children }: { children: ReactNode }) {
  const [loaded, error] = useFonts(appFonts);
  const styles = useStyles();

  if (!loaded && !error) {
    return (
      <View style={styles.loading}>
        <HitaruLoader />
      </View>
    );
  }
  return children;
}

const useStyles = makeStyles((t) => ({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: t.colors.background },
}));
