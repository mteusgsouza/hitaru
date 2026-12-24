import { IconButton, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

interface StepperProps {
  title: string;
  note?: string | null;
  /** "Período" ou "Mês", para os rótulos dos botões. */
  what: string;
  onStep: (direction: -1 | 1) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
}

/** Título com setas para o anterior e o seguinte. */
export function Stepper({ title, note, what, onStep, canGoBack = true, canGoForward = true }: StepperProps) {
  const styles = useStyles();
  return (
    <View style={styles.stepper}>
      <Arrow icon="previous" label={`${what} anterior`} enabled={canGoBack} onPress={() => onStep(-1)} />
      <View style={styles.title} accessibilityLiveRegion="polite">
        <Text variant="heading" accessibilityRole="header" style={styles.centered}>
          {title}
        </Text>
        {note ? (
          <Text variant="caption" color="textMuted" style={styles.centered}>
            {note}
          </Text>
        ) : null}
      </View>
      <Arrow icon="next" label={`${what} seguinte`} enabled={canGoForward} onPress={() => onStep(1)} />
    </View>
  );
}

interface ArrowProps {
  icon: 'previous' | 'next';
  label: string;
  enabled: boolean;
  onPress: () => void;
}

function Arrow({ icon, label, enabled, onPress }: ArrowProps) {
  const styles = useStyles();
  return (
    <View style={enabled ? null : styles.disabled}>
      <IconButton icon={icon} label={label} disabled={!enabled} accessibilityState={{ disabled: !enabled }} onPress={onPress} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  stepper: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(2) },
  title: { flex: 1, gap: t.spacing(0.5) },
  centered: { textAlign: 'center' },
  disabled: { opacity: 0.4 },
}));
