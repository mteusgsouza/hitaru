import { Text, makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';

export function Story({ title, row, children }: { title: string; row?: boolean; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <Text variant="heading">{title}</Text>
      <View style={row ? styles.row : styles.column}>{children}</View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  section: { gap: t.spacing(2.5) },
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: t.spacing(2.5) },
  column: { gap: t.spacing(2.5) },
}));
