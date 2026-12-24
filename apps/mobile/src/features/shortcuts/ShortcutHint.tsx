import { Text, makeStyles } from '@hitaru/ui';
import { Platform } from 'react-native';
import { useWideLayout } from '@/shared/useWideLayout';

/** Lembrete dos atalhos, só onde costuma haver teclado: web em tela larga e desktop. */
export function ShortcutHint({ text }: { text: string }) {
  const styles = useStyles();
  const wide = useWideLayout();
  if (Platform.OS !== 'web' || !wide) return null;
  return (
    <Text variant="caption" color="textMuted" style={styles.hint}>
      {text}
    </Text>
  );
}

const useStyles = makeStyles(() => ({
  hint: { textAlign: 'center' },
}));
