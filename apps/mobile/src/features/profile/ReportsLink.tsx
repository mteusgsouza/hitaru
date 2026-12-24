import { Card, Icon, Text, makeStyles } from '@hitaru/ui';
import { router } from 'expo-router';
import { View } from 'react-native';

export function ReportsLink() {
  const styles = useStyles();
  return (
    <Card onPress={() => router.push('/progress')} padding={10} style={styles.row}>
      <View style={styles.tile}>
        <Icon name="chart" size={20} color="onPrimarySoft" />
      </View>
      <View style={styles.body}>
        <Text weight="semibold">Relatórios</Text>
        <Text variant="caption" color="textMuted">
          Horas, calendário e notas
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
