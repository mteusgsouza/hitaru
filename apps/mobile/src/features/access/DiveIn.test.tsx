import { SEA_MOTION, SUN_HIDDEN, ThemeProvider } from '@hitaru/ui';
import { act, render, renderHook, screen } from '@testing-library/react-native';
import { Text } from 'react-native';
import * as Reanimated from 'react-native-reanimated';
import { DiveIn } from './DiveIn';
import type { AccessStep } from './useSteps';
import { useSun } from './useSun';

jest.mock('react-native-reanimated', () => ({
  __esModule: true,
  ...jest.requireActual('react-native-reanimated'),
  useReducedMotion: jest.fn(() => false),
}));

const door = (open: boolean) => (
  <ThemeProvider>
    <DiveIn open={open} outside={(leaving) => <Text>{leaving ? 'saindo' : 'fora'}</Text>}>
      <Text>app</Text>
    </DiveIn>
  </ThemeProvider>
);
const pass = (ms: number) => act(async () => jest.advanceTimersByTime(ms));

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  jest.mocked(Reanimated.useReducedMotion).mockReturnValue(false);
});

describe('DiveIn', () => {
  it('ao entrar, o app só aparece depois que a água cobre a tela', async () => {
    const { rerender } = await render(door(false));
    expect(screen.getByText('fora')).toBeOnTheScreen();

    await rerender(door(true));
    await pass(SEA_MOTION.flood - 1);
    expect(screen.getByText('saindo')).toBeOnTheScreen();
    expect(screen.queryByText('app')).toBeNull();

    await pass(1);
    expect(screen.getByText('app')).toBeOnTheScreen();
    expect(screen.queryByText('saindo')).toBeNull();
  });

  it('quem já estava dentro abre direto no app', async () => {
    await render(door(true));
    expect(screen.getByText('app')).toBeOnTheScreen();
  });

  it('com movimento reduzido, entra sem mergulho', async () => {
    jest.mocked(Reanimated.useReducedMotion).mockReturnValue(true);
    const { rerender } = await render(door(false));
    await rerender(door(true));
    expect(screen.getByText('app')).toBeOnTheScreen();
  });

  it('se o acesso cair no meio do mergulho, volta para fora', async () => {
    const { rerender } = await render(door(false));
    await rerender(door(true));
    await rerender(door(false));
    await pass(SEA_MOTION.flood + SEA_MOTION.clear);
    expect(screen.getByText('fora')).toBeOnTheScreen();
  });
});

describe('useSun', () => {
  it('nasce só na chegada e some quando a pessoa entra', async () => {
    const initialProps: { step: AccessStep; leaving: boolean } = { step: 'welcome', leaving: false };
    const { result, rerender } = await renderHook(({ step, leaving }: typeof initialProps) => useSun(step, leaving), { initialProps });
    expect(result.current.sunrise).toBe(true);

    await rerender({ step: 'signIn', leaving: false });
    await rerender({ step: 'welcome', leaving: false });
    expect(result.current.sunrise).toBe(false);

    await rerender({ step: 'welcome', leaving: true });
    expect(result.current.sunk).toBe(SUN_HIDDEN);
  });
});
