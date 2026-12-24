import type { ThemePreference } from '@hitaru/ui';
import { deviceStorage } from '@/di/deviceStorage';

const KEY = 'hitaru.theme';

export const THEME_OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'system', label: 'Do sistema' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
];

/** O tema é do aparelho, não da conta. Sem escolha, segue o sistema. */
export function loadThemePreference(): ThemePreference {
  const saved = deviceStorage.read(KEY);
  return THEME_OPTIONS.find((option) => option.value === saved)?.value ?? 'system';
}

export const saveThemePreference = (preference: ThemePreference) => deviceStorage.write(KEY, preference);
