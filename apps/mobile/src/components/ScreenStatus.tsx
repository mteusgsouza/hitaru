import { HitaruLoader, Reveal, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

/** Os dados locais costumam chegar antes disso: sem a espera, o carregando só piscaria. */
const LOADER_DELAY_MS = 250;

/** Carregando ou erro, enquanto a tela ainda não tem dados. */
export function ScreenStatus({ error }: { error?: string | null }) {
  const styles = useStyles();
  return (
    <View style={styles.center}>
      {error ? (
        <Text color="accent">{error}</Text>
      ) : (
        <Reveal delay={LOADER_DELAY_MS}>
          <HitaruLoader size={64} />
        </Reveal>
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: t.spacing(6) },
}));
