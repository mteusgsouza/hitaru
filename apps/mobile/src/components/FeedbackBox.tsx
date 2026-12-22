import { Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';

interface FeedbackBoxProps {
  tone: 'success' | 'error';
  title?: string;
  message?: string;
}

/** Resultado de um exercício, lido pelo leitor de tela assim que aparece. */
export function FeedbackBox({ tone, title, message }: FeedbackBoxProps) {
  const styles = useStyles();
  const color = tone === 'success' ? 'success' : 'onAccentSoft';
  return (
    <View accessibilityRole="alert" style={[styles.box, styles[tone]]}>
      {title ? (
        <Text weight="bold" color={color}>
          {title}
        </Text>
      ) : null}
      {message ? <Text color={color}>{message}</Text> : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  box: { gap: t.spacing(1), borderRadius: t.radii.md, paddingHorizontal: t.spacing(3.5), paddingVertical: t.spacing(3) },
  success: { backgroundColor: t.colors.successSoft },
  error: { backgroundColor: t.colors.accentSoft },
}));
