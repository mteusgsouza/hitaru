import { fireEvent, screen } from '@testing-library/react-native';
import type { ViewStyle } from 'react-native';
import { Text } from '../components/Text';
import { ThemeProvider } from '../theme/ThemeProvider';
import { lightTheme } from '../theme/themes';
import { renderWithTheme } from '../testing/renderWithTheme';
import { motionStyle } from './motions';
import { PressableScale, dimOnPress } from './PressableScale';
import { StepTransition, stepMotion } from './StepTransition';

const start = (style: ReturnType<typeof motionStyle>) => (style.animationName as { from: object }).from;

describe('motionStyle', () => {
  it('desloca e esmaece', () => {
    expect(start(motionStyle('forward', false))).toEqual({ opacity: 0, transform: [{ translateX: 24 }] });
  });

  it('com movimento reduzido só muda a opacidade', () => {
    expect(start(motionStyle('forward', true))).toEqual({ opacity: 0 });
    expect(start(motionStyle('celebrate', true))).toEqual({ opacity: 0 });
  });
});

describe('stepMotion', () => {
  it('segue o sentido do caminho', () => {
    expect([stepMotion(0, 1), stepMotion(2, 1), stepMotion(1, 1)]).toEqual(['forward', 'back', 'fade']);
  });
});

describe('StepTransition', () => {
  it('troca o conteúdo ao mudar de passo', async () => {
    const step = (name: string, position: number) => (
      <StepTransition step={name} position={position}>
        <Text>{name}</Text>
      </StepTransition>
    );
    const { rerender } = await renderWithTheme(step('nível', 1));
    await rerender(<ThemeProvider theme={lightTheme}>{step('objetivos', 2)}</ThemeProvider>);

    expect(screen.getByText('objetivos')).toBeOnTheScreen();
    expect(screen.queryByText('nível')).toBeNull();
  });
});

describe('PressableScale', () => {
  it('continua um botão acessível', async () => {
    const onPress = jest.fn();
    await renderWithTheme(
      <PressableScale accessibilityRole="button" accessibilityLabel="Falar" onPress={onPress}>
        <Text>mic</Text>
      </PressableScale>,
    );

    await fireEvent.press(screen.getByRole('button', { name: 'Falar' }));

    expect(onPress).toHaveBeenCalledTimes(1);
  });

  // No Android e no iOS, crescer num lugar sem largura definida estica o botão até a altura da tela.
  it('a face só cresce quando quem usa pede', async () => {
    const face = (style?: ViewStyle) => (
      <PressableScale accessibilityRole="button" faceStyle={style}>
        <Text>mic</Text>
      </PressableScale>
    );
    const { rerender } = await renderWithTheme(face());
    expect(screen.getByRole('button').children[0]).not.toHaveStyle({ flexGrow: 1 });

    await rerender(<ThemeProvider theme={lightTheme}>{face({ flexGrow: 1 })}</ThemeProvider>);
    expect(screen.getByRole('button').children[0]).toHaveStyle({ flexGrow: 1 });
  });

  it('linhas largas só esmaecem enquanto o dedo está nelas', () => {
    const style = dimOnPress({ flex: 1 });
    expect(style({ pressed: true })).toEqual([{ flex: 1 }, { opacity: 0.7 }]);
    expect(style({ pressed: false })).toEqual([{ flex: 1 }, false]);
  });
});
