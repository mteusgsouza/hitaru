import { Button, FieldNote, makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';

interface ActionRowProps {
  title: string;
  onPress: () => void;
  busy: boolean;
  disabled?: boolean;
  /** O que deu errado, logo acima dos botões. */
  error?: string | null;
  danger?: boolean;
  /** O outro caminho, à esquerda do botão. */
  children?: ReactNode;
}

/** O fim de um formulário: um só botão principal e, ao lado, a alternativa. */
export function ActionRow({ title, onPress, busy, disabled, error, danger = false, children }: ActionRowProps) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <FieldNote error={error} />
      <View style={styles.actions}>
        <View style={styles.other}>{children}</View>
        <Button title={title} size="compact" variant={danger ? 'accent' : 'primary'} trailingIcon={danger ? undefined : 'arrowRight'}
          loading={busy} disabled={disabled} onPress={onPress} />
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(1.5) },
  actions: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: t.spacing(3), minHeight: t.hitSlop },
  other: { flexShrink: 1 },
}));
