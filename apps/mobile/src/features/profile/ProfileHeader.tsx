import { IconButton, KanjiTile, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { openScreen } from '@/navigation/openScreen';
import { formatMonthYear, plural } from '@/shared/format';

interface ProfileHeaderProps {
  since: Date | null;
  streak: number;
}

export function ProfileHeader({ since, streak }: ProfileHeaderProps) {
  const styles = useStyles();
  const started = since ? `Estudando desde ${formatMonthYear(since)}` : 'Comece seu primeiro estudo';
  const days = streak > 0 ? ` · ${plural(streak, 'dia seguido', 'dias seguidos')}` : '';
  return (
    <View style={styles.row}>
      <KanjiTile glyph="私" size={48} tone="primary" />
      <View style={styles.texts}>
        <Text variant="heading" accessibilityRole="header">
          Seu perfil
        </Text>
        <Text variant="caption" color="textMuted">
          {started + days}
        </Text>
      </View>
      <IconButton icon="settings" label="Configurações" onPress={() => openScreen('/settings')} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  texts: { flex: 1, gap: t.spacing(0.5) },
}));
