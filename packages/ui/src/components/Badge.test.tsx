import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { lightTheme } from '../theme/themes';
import { Badge } from './Badge';

describe('Badge', () => {
  it('usa as cores do tom escolhido', async () => {
    await renderWithTheme(<Badge label="24" tone="primary" />);

    expect(screen.getByText('24')).toHaveStyle({ color: lightTheme.colors.onPrimarySoft });
  });

  it('um texto comprido é cortado numa linha, sem passar da tela', async () => {
    await renderWithTheme(<Badge label="Um título de deck bem comprido" />);

    expect(screen.getByText(/^Um título/).props.numberOfLines).toBe(1);
    expect(screen.toJSON()).toHaveStyle({ maxWidth: '100%' });
  });
});
