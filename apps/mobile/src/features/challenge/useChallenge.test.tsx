import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { challengeProgress, challengeTitle, weekProgress } from './prompts';
import { useChallenge } from './useChallenge';
import { useSentence } from './useSentence';

describe('desafios da semana', () => {
  it('verifica, aceita a correção e avança; dá para mudar a quantidade e desligar', async () => {
    const ctx = newContext();
    const { result } = await renderServiceHook(() => {
      const state = useChallenge();
      return { state, sentence: useSentence(state, 0) };
    }, ctx);
    await waitFor(() => expect(result.current.state.view).not.toBeNull());
    const first = () => {
      const view = result.current.state.view!;
      return { view, item: view.items[0]! };
    };

    await act(async () => result.current.sentence.type('魔法はきれいだでした。'));
    await act(async () => void (await result.current.sentence.check()));
    expect(result.current.sentence.correction?.corrected).toBe('魔法はきれいでした。');
    await act(async () => void (await result.current.sentence.accept('魔法はきれいでした。')));
    expect(challengeProgress(first().view, first().item)).toBe('1 de 3');
    expect(result.current.sentence.text).toBe('');

    await act(async () => void (await result.current.state.configure({ level: 'advanced' })));
    expect(challengeTitle(first().view, first().item.challenge)).toContain('5 frases');
    expect(weekProgress(first().view)).toBe('0 de 3 concluídos');

    await act(async () => void (await result.current.state.configure({ challengesEnabled: false })));
    expect(result.current.state.view?.items).toEqual([]);
  });
});
