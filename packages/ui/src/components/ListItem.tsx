import type { ReactNode } from 'react';
import { Pressable, View, type PressableProps } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { Card } from './Card';
import { KanjiTile } from './KanjiTile';
import { Surface } from './Surface';
import { Text } from './Text';

export interface ListItemProps {
  title: string;
  meta?: string;
  glyph?: string;
  /** Conteúdo decorativo à direita (selo, contagem). */
  trailing?: ReactNode;
  /** Botão à direita: fica fora da área de toque da linha (botão dentro de botão não vale na web). */
  action?: ReactNode;
  onPress?: PressableProps['onPress'];
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), minHeight: 60 },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  body: { flex: 1, gap: t.spacing(0.5) },
}));

export function ListItem({ title, meta, glyph, trailing, action, onPress }: ListItemProps) {
  const styles = useStyles();
  const content = (
    <>
      {glyph ? <KanjiTile glyph={glyph} /> : null}
      <View style={styles.body}>
        <Text weight="semibold" numberOfLines={2}>
          {title}
        </Text>
        {meta ? (
          <Text variant="caption" color="textMuted">
            {meta}
          </Text>
        ) : null}
      </View>
      {trailing ? <View>{trailing}</View> : null}
    </>
  );

  if (!action) {
    return (
      <Card onPress={onPress} padding={10} style={styles.row}>
        {content}
      </Card>
    );
  }
  return (
    <Surface padding={10} style={styles.row}>
      <Pressable accessibilityRole="button" disabled={!onPress} onPress={onPress} style={dimOnPress(styles.main)}>
        {content}
      </Pressable>
      {action}
    </Surface>
  );
}
