import { render, type RenderOptions } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { lightTheme } from '../theme/themes';
import { ThemeProvider } from '../theme/ThemeProvider';
import type { Theme } from '../theme/types';

/** Renderiza um componente dentro do ThemeProvider (tema fixo para testes determinísticos). */
export function renderWithTheme(ui: ReactElement, theme: Theme = lightTheme, options?: RenderOptions) {
  return render(<ThemeProvider theme={theme}>{ui}</ThemeProvider>, options);
}
