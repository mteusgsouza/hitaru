import { Card, Icon, Text, makeStyles, type IconName } from '@hitaru/ui';
import { View } from 'react-native';

interface LinkRowProps {
  icon: IconName;
  title: string;
  meta: string;
  onPress: () => void;
}

/** Linha que leva a outra tela. */
export function LinkRow({ icon, title, meta, onPress }: LinkRowProps) {
  const styles = useStyles();
  return (
    <Card onPress={onPress} padding={10} style={styles.row}>
      <View style={styles.tile}>
        <Icon name={icon} size={20} color="onPrimarySoft" />
      </View>
      <View style={styles.body}>
        <Text weight="semibold" numberOfLines={1}>
          {title}
        </Text>
        <Text variant="caption" color="textMuted">
          {meta}
        </Text>
      </View>
      <Icon name="next" size={18} />
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), minHeight: 60 },
  tile: {
    width: 40,
    height: 40,
    borderRadius: t.radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.primarySoft,
  },
  body: { flex: 1, gap: t.spacing(0.5) },
}));
