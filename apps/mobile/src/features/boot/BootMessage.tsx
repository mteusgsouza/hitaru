import { EmptyState, makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';

interface BootMessageProps {
  title: string;
  message: string;
  action?: ReactNode;
}

/** Tela cheia para quando o app não pode abrir. */
export function BootMessage({ title, message, action }: BootMessageProps) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <EmptyState glyph="浸" title={title} message={message} action={action} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { flex: 1, justifyContent: 'center', padding: t.spacing(5), backgroundColor: t.colors.background },
}));
