import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it.each([
    [0.22, 22],
    [-1, 0],
    [3, 100],
  ])('valor %s vira %s%%', async (value, now) => {
    await renderWithTheme(<ProgressBar value={value} label="Estudo de hoje" />);

    expect(screen.getByRole('progressbar', { name: 'Estudo de hoje' })).toHaveAccessibilityValue({ now });
  });
});
