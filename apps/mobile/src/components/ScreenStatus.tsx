import { HitaruLoader, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

/** Carregando ou erro, enquanto a tela ainda não tem dados. */
export function ScreenStatus({ error }: { error?: string | null }) {
  const styles = useStyles();
  return (
    <View style={styles.center}>{error ? <Text color="accent">{error}</Text> : <HitaruLoader size={64} />}</View>
  );
}

const useStyles = makeStyles((t) => ({
  center: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: t.spacing(6) },
}));
