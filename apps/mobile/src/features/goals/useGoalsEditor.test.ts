import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useGoalsEditor } from './useGoalsEditor';

async function openEditor(examDate: Date | null) {
  const ctx = newContext();
  await ctx.goals.replaceAll([{ kind: 'jlpt', level: 'N5', targetDate: examDate }]);
  const onSaved = jest.fn();
  const { result } = await renderServiceHook(() => useGoalsEditor(onSaved), ctx);
  await waitFor(() => expect(result.current.draft).not.toBeNull());
  return { ctx, onSaved, result };
}

describe('useGoalsEditor', () => {
  it('guarda o dia da prova', async () => {
    const { ctx, onSaved, result } = await openEditor(null);
    await act(async () => result.current.change({ examDate: '04/07/2099' }));
    await act(async () => result.current.save());
    expect(onSaved).toHaveBeenCalledTimes(1);
    expect(await ctx.goals.findAll()).toEqual([{ kind: 'jlpt', level: 'N5', targetDate: new Date(2099, 6, 4) }]);
  });

  it('não salva uma data torta', async () => {
    const { onSaved, result } = await openEditor(null);
    await act(async () => result.current.change({ examDate: '07/20/27' }));
    await act(async () => result.current.save());
    expect(result.current.examError).toMatch(/dia, mês e ano/);
    expect(result.current.error).toBe('Confira a data da prova.');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('uma prova que já passou não impede de mudar o resto', async () => {
    const { onSaved, result } = await openEditor(new Date(2020, 6, 5));
    await act(async () => result.current.toggleInterest('travel'));
    await act(async () => result.current.save());
    expect(result.current.examError).toBeNull();
    expect(onSaved).toHaveBeenCalledTimes(1);
  });
});
