import { act, screen } from '@testing-library/react-native';
import { Text } from '../components/Text';
import { ThemeProvider } from '../theme/ThemeProvider';
import { lightTheme } from '../theme/themes';
import { renderWithTheme } from '../testing/renderWithTheme';
import { Cascade } from './Cascade';

// O estilo da animação não chega ao resultado do teste: aqui só importa quem se mexe e com que espera.
jest.mock('./Reveal', () => {
  const { View } = jest.requireActual('react-native');
  return {
    Reveal: ({ motion, delay, children }: { motion: string | null; delay: number; children: React.ReactNode }) => (
      <View testID="item" accessibilityHint={motion ? `${motion} ${delay}` : 'parado'}>
        {children}
      </View>
    ),
  };
});

const list = (names: string[], filter = 'all') => (
  <Cascade key={filter}>
    {names.map((name) => (
      <Text key={name}>{name}</Text>
    ))}
  </Cascade>
);
const themed = (element: React.ReactElement) => <ThemeProvider theme={lightTheme}>{element}</ThemeProvider>;
const moves = () => screen.getAllByTestId('item').map((item) => item.props.accessibilityHint);
const settle = () => act(async () => jest.runOnlyPendingTimers());

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Cascade', () => {
  it('os itens entram um depois do outro e depois param', async () => {
    await renderWithTheme(list(['a', 'b', 'c']));
    expect(moves()).toEqual(['rise 0', 'rise 30', 'rise 60']);
    await settle();
    expect(moves()).toEqual(['parado', 'parado', 'parado']);
  });

  it('numa lista longa, a espera tem limite', async () => {
    await renderWithTheme(list(Array.from({ length: 20 }, (_, i) => `d${i}`)));
    expect(moves().at(-1)).toBe('rise 240');
  });

  it('só o que chegou agora se mexe', async () => {
    const { rerender } = await renderWithTheme(list(['a', 'b']));
    await settle();
    await rerender(themed(list(['a', 'b', 'c', 'd'])));
    expect(moves()).toEqual(['parado', 'parado', 'rise 0', 'rise 30']);
  });

  it('com outra chave, a lista inteira entra de novo', async () => {
    const { rerender } = await renderWithTheme(list(['a', 'b']));
    await settle();
    await rerender(themed(list(['b'], 'kana')));
    expect(moves()).toEqual(['rise 0']);
  });
});
