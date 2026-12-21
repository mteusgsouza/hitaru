import { Path } from 'react-native-svg';

export const WAVE_TOP = 'M12 65c6-4 12-4 18 0s12 4 18 0 12-4 18 0 12 4 18 0';
export const WAVE_BOTTOM = 'M21 79c6-4 12-4 18 0s12 4 18 0 12-4 18 0';

export function Wave({ d, color }: { d: string; color: string }) {
  return <Path d={d} stroke={color} strokeWidth={4} strokeLinecap="round" fill="none" />;
}
