import { screen } from '@testing-library/react-native';
import { renderWithTheme } from '../testing/renderWithTheme';
import { ThemeProvider } from '../theme/ThemeProvider';
import { brandColors, type LogoVariant } from '../theme/brand';
import { lightTheme } from '../theme/themes';
import { HitaruLoader } from './HitaruLoader';
import { HitaruLogo } from './HitaruLogo';
import { SeaFlood } from './SeaFlood';
import { SUN_HIDDEN, driftLoop } from './seaMotion';
import { SeaScene } from './SeaScene';
import { seaWave } from './seaWave';
import { GLINTS, glintLayout } from './SunGlints';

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

  it('a onda corre um comprimento exato, para a repetição não ter emenda', () => {
    expect(driftLoop(130, 9000, 'left')).toMatchObject({
      animationName: { from: { transform: [{ translateX: 0 }] }, to: { transform: [{ translateX: -130 }] } },
      animationIterationCount: 'infinite',
    });
  });

  it('o sol desponta antes dos reflexos, que surgem um depois do outro', () => {
    const horizonLine = 1;
    const appears = GLINTS.map((glint) => glint.appears);
    expect(SUN_HIDDEN).toBeGreaterThan(horizonLine);
    expect(Math.max(...appears)).toBeLessThan(horizonLine);
    expect(appears).toEqual([...appears].sort((a, b) => b - a));
    // Com o sol no lugar das boas-vindas (0,12), todos já estão inteiros.
    expect(Math.min(...GLINTS.map((glint) => glint.full))).toBeGreaterThan(0.12);
  });
});

describe('glintLayout', () => {
  it('num sol pequeno os reflexos encolhem e cabem todos na faixa do celular', () => {
    const { top, spacing, thickness } = glintLayout(40);
    const waterAboveSheet = 44;
    expect(top + spacing * (GLINTS.length - 1) + thickness).toBeLessThan(waterAboveSheet);
    expect(thickness).toBeLessThan(glintLayout(120).thickness);
  });

  it('acima de um certo tamanho as medidas param de crescer', () => {
    expect(glintLayout(101)).toEqual(glintLayout(120));
  });
});

describe('SeaFlood', () => {
  it('segura os toques enquanto sobe e os libera ao se desfazer', async () => {
    const { rerender } = await renderWithTheme(<SeaFlood width={390} height={844} />);
    expect(screen.toJSON()).toMatchObject({ props: { pointerEvents: 'auto' } });

    await rerender(
      <ThemeProvider theme={lightTheme}>
        <SeaFlood width={390} height={844} clearing />
      </ThemeProvider>,
    );
    expect(screen.toJSON()).toMatchObject({ props: { pointerEvents: 'none' } });
  });
});
