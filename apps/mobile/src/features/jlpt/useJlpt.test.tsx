import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useJlpt } from './useJlpt';

it('abre no nível do objetivo e deixa ver os outros', async () => {
  const ctx = newContext();
  await ctx.goals.replaceAll([{ kind: 'jlpt', level: 'N4', targetDate: null }]);
  const { result } = await renderServiceHook(useJlpt, ctx);
  await waitFor(() => expect(result.current?.data?.level).toBe('N4'));
  await act(async () => result.current.pickLevel('N2'));
  await waitFor(() => expect(result.current.data?.level).toBe('N2'));
});
