import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { brandColors, type LogoVariant } from '../theme/brand';
import { HitaruLoader } from './HitaruLoader';
import { HitaruLogo } from './HitaruLogo';

describe('HitaruLogo', () => {
  it.each(Object.keys(brandColors) as LogoVariant[])('renderiza a variante %s', async (variant) => {
    await renderWithTheme(<HitaruLogo variant={variant} />);

    expect(screen.getByLabelText('Hitaru')).toBeOnTheScreen();
  });
});

describe('HitaruLoader', () => {
  it('se anuncia como carregando', async () => {
    await renderWithTheme(<HitaruLoader />);

    expect(screen.getByRole('progressbar', { name: 'Carregando' })).toBeOnTheScreen();
  });
});
