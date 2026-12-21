import { View, type ViewProps } from 'react-native';
import { makeStyles } from '../theme/makeStyles';

export interface SurfaceProps extends ViewProps {
  /** 'outlined' = cartão branco com borda; 'inverse' = destaque escuro (ex.: card "Estudo de hoje"). */
  tone?: 'outlined' | 'muted' | 'inverse';
  padding?: number;
}

const useStyles = makeStyles((t) => ({
  outlined: { backgroundColor: t.colors.surface, borderColor: t.colors.border, borderWidth: 1, borderRadius: t.radii.lg },
  muted: { backgroundColor: t.colors.surfaceMuted, borderRadius: t.radii.lg },
  inverse: { backgroundColor: t.colors.inverse, borderRadius: t.radii.xl },
}));

export function Surface({ tone = 'outlined', padding = 16, style, ...rest }: SurfaceProps) {
  const styles = useStyles();
  return <View style={[styles[tone], { padding }, style]} {...rest} />;
}
