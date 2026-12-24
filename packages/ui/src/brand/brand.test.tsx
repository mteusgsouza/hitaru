import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { brandColors, type LogoVariant } from '../theme/brand';
import { HitaruLoader } from './HitaruLoader';
import { HitaruLogo } from './HitaruLogo';
import { SeaScene } from './SeaScene';
import { seaWave } from './seaWave';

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

describe('SeaScene', () => {
  it('é só decoração para o leitor de tela', async () => {
    await renderWithTheme(<SeaScene width={390} height={190} horizon={104} radius={40} sunX={300} />);

    expect(screen.toJSON()).toMatchObject({ props: { 'aria-hidden': true } });
  });

  it('a onda cobre a largura toda, mesmo deslocada', () => {
    const path = seaWave(390, 190, { y: 100, height: 10, length: 170, shift: -60 });
    const ends = [...path.matchAll(/T([\d.-]+) /g)].map((match) => Number(match[1]));
    expect(Math.max(...ends)).toBeGreaterThanOrEqual(390);
    expect(path.startsWith('M-230 100')).toBe(true);
  });
});
