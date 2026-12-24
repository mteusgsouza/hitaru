import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme, useWindowDimensions } from 'react-native';
import { NARROW_SCREEN, narrowTheme } from './createTheme';
import { themes, type ThemeName } from './themes';
import type { Theme } from './types';

export type ThemePreference = ThemeName | 'system';

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: ReactNode;
  /** Preferência inicial (padrão: seguir o sistema). */
  initialPreference?: ThemePreference;
  /** A pessoa trocou de tema: quem monta o app guarda a escolha. */
  onPreferenceChange?: (preference: ThemePreference) => void;
  /** Força um tema específico (útil em testes e no Storybook). */
  theme?: Theme;
}

export function ThemeProvider({ children, initialPreference = 'system', onPreferenceChange, theme: forced }: ThemeProviderProps) {
  const scheme = useColorScheme();
  const narrow = useWindowDimensions().width <= NARROW_SCREEN;
  const [preference, setCurrent] = useState<ThemePreference>(initialPreference);
  const setPreference = useCallback(
    (next: ThemePreference) => {
      setCurrent(next);
      onPreferenceChange?.(next);
    },
    [onPreferenceChange],
  );

  const value = useMemo<ThemeContextValue>(() => {
    const name: ThemeName = preference === 'system' ? (scheme === 'dark' ? 'dark' : 'light') : preference;
    const theme = forced ?? (narrow ? narrowTheme(themes[name]) : themes[name]);
    return { theme, preference, setPreference };
  }, [forced, narrow, preference, scheme, setPreference]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

function useThemeContext(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme precisa estar dentro de <ThemeProvider>.');
  return ctx;
}

export const useTheme = (): Theme => useThemeContext().theme;

export function useThemePreference() {
  const { preference, setPreference } = useThemeContext();
  return [preference, setPreference] as const;
}
