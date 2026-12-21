import type { ReactNode } from 'react';
import { View, type PressableProps } from 'react-native';
import { makeStyles } from '../theme/makeStyles';
import { Card } from './Card';
import { KanjiTile } from './KanjiTile';
import { Text } from './Text';

export interface ListItemProps {
  title: string;
  meta?: string;
  glyph?: string;
  trailing?: ReactNode;
  onPress?: PressableProps['onPress'];
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), minHeight: 60 },
  body: { flex: 1, gap: t.spacing(0.5) },
}));

export function ListItem({ title, meta, glyph, trailing, onPress }: ListItemProps) {
  const styles = useStyles();
  return (
    <Card onPress={onPress} padding={10} style={styles.row}>
      {glyph ? <KanjiTile glyph={glyph} /> : null}
      <View style={styles.body}>
        <Text weight="semibold">{title}</Text>
        {meta ? (
          <Text variant="caption" color="textMuted">
            {meta}
          </Text>
        ) : null}
      </View>
      {trailing}
    </Card>
  );
}
