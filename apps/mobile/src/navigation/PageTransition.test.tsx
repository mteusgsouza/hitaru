import { act, render, screen } from '@testing-library/react-native';
import { PageTransition } from './PageTransition';

// O movimento em si é CSS e não roda no jest: aqui importa qual foi escolhido.
jest.mock('@hitaru/ui', () => {
  const { Text } = jest.requireActual('react-native');
  return { Reveal: ({ motion }: { motion: string | null }) => <Text>{motion ?? 'sem movimento'}</Text> };
});

let mockState: { routes: { key: string; name: string }[] };
jest.mock('expo-router/react-navigation', () => ({
  useNavigationState: (select: (state: typeof mockState) => unknown) => select(mockState),
}));

const route = (name: string) => ({ key: `${name}-1`, name });

/** Um Stack de mentira com as rotas dadas, a última no topo. */
function fakeStack(...names: string[]) {
  const listeners = new Set<() => void>();
  let routes = names.map(route);
  mockState = { routes };
  return {
    navigation: {
      getState: () => ({ index: routes.length - 1, routes }),
      addListener: (_: 'blur', listener: () => void) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    },
    push: (name: string) => {
      routes = [...routes, route(name)];
      listeners.forEach((listener) => listener());
    },
  };
}

describe('PageTransition', () => {
  it('a primeira tela não entra animada', async () => {
    await render(<PageTransition route={route('(tabs)')} navigation={fakeStack('(tabs)').navigation}>{null}</PageTransition>);
    expect(screen.getByText('sem movimento')).toBeOnTheScreen();
  });

  it('uma tela aberta por cima entra pelo lado', async () => {
    const { navigation } = fakeStack('(tabs)', 'deck/[id]');
    await render(<PageTransition route={route('deck/[id]')} navigation={navigation}>{null}</PageTransition>);
    expect(screen.getByText('forward')).toBeOnTheScreen();
  });

  it.each([
    ['deck/[id]', 'back'],
    ['entry/form', 'fade'],
  ])('coberta por %s, fica pronta para voltar com %s', async (name, motion) => {
    const stack = fakeStack('(tabs)');
    await render(<PageTransition route={route('(tabs)')} navigation={stack.navigation}>{null}</PageTransition>);
    await act(async () => stack.push(name));
    expect(screen.getByText(motion)).toBeOnTheScreen();
  });
});
