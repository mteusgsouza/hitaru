import { IconButton, ProgressBar, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { goBack } from '@/components/Headers';
import { formatClock } from '@/shared/format';

interface ExamHeaderProps {
  index: number;
  total: number;
  remainingMs: number;
}

/** Topo do simulado: sair, progresso, questão atual e tempo que falta. */
export function ExamHeader({ index, total, remainingMs }: ExamHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <IconButton icon="close" label="Sair do simulado" onPress={goBack} />
      <View style={styles.bar}>
        <ProgressBar label="Progresso do simulado" value={index / total} tone="link" />
      </View>
      <View>
        {/* Guarda o lugar do maior texto possível: sem ele, a barra mudaria de tamanho a cada segundo. */}
        <Text variant="label" style={[styles.digits, styles.widest]} aria-hidden>
          {total}/{total} · 00:00
        </Text>
        <Text variant="label" color="textMuted" numberOfLines={1} style={[styles.digits, styles.counter]}>
          {index + 1}/{total} · {formatClock(remainingMs)}
        </Text>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
  bar: { flex: 1 },
  // Algarismos todos da mesma largura.
  digits: { fontVariant: ['tabular-nums'] },
  widest: { opacity: 0 },
  counter: { position: 'absolute', left: 0, right: 0, textAlign: 'right' },
}));
