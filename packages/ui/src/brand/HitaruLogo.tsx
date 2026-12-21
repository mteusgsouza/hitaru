import { useId } from 'react';
import Svg, { ClipPath, Defs, G, Rect } from 'react-native-svg';
import { brandColors, type LogoVariant } from '../theme/brand';
import { useTheme } from '../theme/ThemeProvider';
import { LOGO_ART } from './logoArt';

export interface HitaruLogoProps {
  /** Sem variante, segue o tema: principal no claro, noturno no escuro. */
  variant?: LogoVariant;
  size?: number;
}

export function HitaruLogo({ variant, size = 64 }: HitaruLogoProps) {
  const dark = useTheme().dark;
  const name = variant ?? (dark ? 'night' : 'main');
  const colors = brandColors[name];
  // ids de SVG são globais na web; useId traz ':' que quebra url(#...)
  const clipId = `hitaru-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <Svg width={size} height={size} viewBox="0 0 96 96" accessibilityLabel="Hitaru">
      <Defs>
        <ClipPath id={clipId}>
          <Rect width={96} height={96} rx={24} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        <Rect width={96} height={96} fill={colors.background} />
        {LOGO_ART[name]()}
      </G>
      <Rect x={0.5} y={0.5} width={95} height={95} rx={23.5} fill="none" stroke={colors.border} />
    </Svg>
  );
}
