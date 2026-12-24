import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useReminders } from './useReminders';

it('desligar um aviso o cancela; ligar pede a permissão e mostra se foi negada', async () => {
  const ctx = newContext();
  ctx.reminders.allow = false;
  const { result } = await renderServiceHook(() => useReminders(), ctx);
  await waitFor(() => expect(result.current?.status).toMatchObject({ streak: true, challenge: true }));

  await act(async () => void (await result.current.change({ challenge: false })));
  expect(result.current.status?.challenge).toBe(false);
  expect(ctx.reminders.scheduled).toEqual([]);
  expect(ctx.reminders.asked).toBe(0);

  await act(async () => void (await result.current.change({ challenge: true })));
  expect(ctx.reminders.asked).toBe(1);
  expect(result.current.status).toMatchObject({ challenge: true, permitted: false });
});
