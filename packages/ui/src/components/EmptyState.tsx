import type { ReactNode } from 'react';
import { View } from 'react-native';
import { makeStyles } from '../theme/makeStyles';
import { KanjiTile } from './KanjiTile';
import { Text } from './Text';

export interface EmptyStateProps {
  glyph: string;
  title: string;
  message: string;
  /** Ação opcional (ex.: botão para Explorar). */
  action?: ReactNode;
}

const useStyles = makeStyles((t) => ({
  root: { alignItems: 'center', gap: t.spacing(2.5), paddingVertical: t.spacing(8), paddingHorizontal: t.spacing(4) },
  message: { textAlign: 'center' },
  action: { alignSelf: 'stretch', marginTop: t.spacing(2) },
}));

export function EmptyState({ glyph, title, message, action }: EmptyStateProps) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <KanjiTile glyph={glyph} size={64} />
      <Text variant="heading" style={styles.message}>
        {title}
      </Text>
      <Text color="textMuted" style={styles.message}>
        {message}
      </Text>
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}
