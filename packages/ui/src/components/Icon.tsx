import Svg, { Path } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';
import type { ThemeColors } from '../theme/types';
import { iconPaths, type IconName } from './icons';

export interface IconProps {
  name: IconName;
  size?: number;
  color?: keyof ThemeColors;
}

/** Ícone decorativo de traço; o texto acessível fica no componente que o usa. */
export function Icon({ name, size = 22, color = 'text' }: IconProps) {
  const theme = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d={iconPaths[name]}
        stroke={theme.colors[color]}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
