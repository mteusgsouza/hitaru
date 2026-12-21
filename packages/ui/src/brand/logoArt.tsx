import type { ReactNode } from 'react';
import { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import { brandColors, type LogoVariant } from '../theme/brand';
import { fontFamilies } from '../theme/fonts';
import { Wave, WAVE_BOTTOM, WAVE_TOP } from './waves';

function SunAndWater({ variant }: { variant: 'main' | 'night' }) {
  const c = brandColors[variant];
  return (
    <>
      <Circle cx={48} cy={52} r={26} fill={c.sun} />
      <Rect y={52} width={96} height={44} fill={c.water} />
      <Wave d={WAVE_TOP} color={c.waves} />
      <Wave d={WAVE_BOTTOM} color={c.waves} />
    </>
  );
}

function Mono() {
  const c = brandColors.mono;
  return (
    <>
      <Path d="M22 52a26 26 0 0 1 52 0" fill={c.sun} />
      <Path d="M10 52h76" stroke={c.sun} strokeWidth={4} strokeLinecap="round" />
      <Wave d={WAVE_TOP} color={c.waves} />
      <Wave d={WAVE_BOTTOM} color={c.waves} />
    </>
  );
}

function Glyph({ text, y, size, color }: { text: string; y: number; size: number; color: string }) {
  return (
    <SvgText x={48} y={y} textAnchor="middle" fontFamily={fontFamilies.serifBold} fontSize={size} fill={color}>
      {text}
    </SvgText>
  );
}

function Seal() {
  const c = brandColors.seal;
  return (
    <>
      <Rect x={14} y={14} width={68} height={68} rx={14} fill="none" stroke={c.sun} strokeWidth={3} />
      <Glyph text="浸" y={65} size={44} color={c.sun} />
    </>
  );
}

function Kana() {
  const c = brandColors.kana;
  return (
    <>
      <Circle cx={48} cy={44} r={26} fill={c.sun} />
      <Glyph text="ひ" y={56} size={34} color={c.water} />
      <Wave d="M21 80c6-4 12-4 18 0s12 4 18 0 12-4 18 0" color={c.waves} />
    </>
  );
}

export const LOGO_ART: Record<LogoVariant, () => ReactNode> = {
  main: () => <SunAndWater variant="main" />,
  night: () => <SunAndWater variant="night" />,
  mono: () => <Mono />,
  seal: () => <Seal />,
  kana: () => <Kana />,
};
