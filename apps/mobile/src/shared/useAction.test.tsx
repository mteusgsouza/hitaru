import { act, renderHook } from '@testing-library/react-native';
import { useAction } from './useAction';

/** Uma ação que só termina quando o teste manda. */
function slow() {
  let finish = () => {};
  const work = jest.fn(() => new Promise<string>((resolve) => (finish = () => resolve('ok'))));
  return { work, finish: () => finish() };
}

describe('useAction', () => {
  it('ignora toques repetidos enquanto a ação não termina, e depois volta a aceitar', async () => {
    const { result } = await renderHook(() => useAction());
    const { work, finish } = slow();
    const answers: (string | null)[] = [];
    await act(async () => {
      // Os três no mesmo instante, antes de a tela se redesenhar com o botão desligado.
      const taps = [1, 2, 3].map(() => result.current.run(work));
      finish();
      answers.push(...(await Promise.all(taps)));
    });
    expect(work).toHaveBeenCalledTimes(1);
    expect(answers).toEqual(['ok', null, null]);
    expect(result.current.busy).toBe(false);

    await act(async () => void (await result.current.run(async () => 'de novo')));
    await act(async () => void (await result.current.run(async () => Promise.reject(new Error('falhou')))));
    expect(result.current.error).toBe('falhou');
  });

  it('nas configurações, cada escolha vale', async () => {
    const { result } = await renderHook(() => useAction({ overlap: true }));
    const chosen: number[] = [];
    await act(async () => void (await Promise.all([10, 20].map((n) => result.current.run(async () => chosen.push(n))))));
    expect(chosen).toEqual([10, 20]);
  });
});
