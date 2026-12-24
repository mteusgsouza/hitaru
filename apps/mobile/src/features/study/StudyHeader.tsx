import { Badge, IconButton, ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { goBack } from '@/components/Headers';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';

interface StudyHeaderProps {
  position: number;
  total: number;
  badges: string[];
}

export function StudyHeader({ position, total, badges }: StudyHeaderProps) {
  const styles = useStyles();
  useShortcuts({ Escape: goBack });
  return (
    <>
      <View style={styles.row}>
        <IconButton icon="close" label="Sair do estudo" onPress={goBack} />
        <View style={styles.bar}>
          <ProgressBar label="Progresso da sessão" value={total === 0 ? 0 : (position - 1) / total} />
        </View>
        <Text variant="label" color="textMuted">
          {position}/{total}
        </Text>
      </View>
      <View style={styles.badges}>
        {badges.map((label, i) => (
          <Badge key={label} label={label} tone={i === 0 ? 'primary' : 'neutral'} />
        ))}
      </View>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  bar: { flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
}));
