import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { lightTheme } from '../theme/themes';
import { Badge } from './Badge';

describe('Badge', () => {
  it('usa as cores do tom escolhido', async () => {
    await renderWithTheme(<Badge label="24" tone="primary" />);

    expect(screen.getByText('24')).toHaveStyle({ color: lightTheme.colors.onPrimarySoft });
  });
});
