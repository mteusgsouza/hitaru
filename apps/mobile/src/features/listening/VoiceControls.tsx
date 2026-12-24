import { Button, Icon, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import type { useVoice } from './useVoice';

export const NO_VOICE = 'Este aparelho não tem uma voz em japonês. Instale uma nas configurações de voz do sistema.';

/** Ouvir de novo e ouvir devagar, ou por que não dá para ouvir. */
export function VoiceControls({ voice }: { voice: ReturnType<typeof useVoice> }) {
  const styles = useStyles();
  const { available, failed, play } = voice;
  if (available === null) return <Text color="textMuted">Procurando uma voz em japonês…</Text>;
  if (!available) return <FeedbackBox tone="error" message={NO_VOICE} />;
  return (
    <>
      <View style={styles.row}>
        <Button title="Ouvir" fullWidth={false} icon={<Icon name="sound" size={18} color="onPrimary" />} onPress={() => play()} />
        <Button title="Devagar" variant="secondary" fullWidth={false} onPress={() => play(true)} />
      </View>
      {failed ? <FeedbackBox tone="error" message="Não deu para tocar agora. Tente de novo." /> : null}
    </>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: t.spacing(2.5) },
}));
