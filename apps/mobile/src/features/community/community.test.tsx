import { AddCatalogDeck, ForkDeck, type DeckId, type UserId } from '@hitaru/core';
import { act, waitFor } from '@testing-library/react-native';
import { LOCAL_USER_ID } from '@/di/currentUser';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { usePublish } from './usePublish';
import { useReport } from './useReport';

const DECK = 'deck-n5' as DeckId;
const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };

async function openPublish(signedIn = true) {
  const ctx = newContext();
  if (signedIn) await ctx.cloud.auth.signUp(ana);
  await new AddCatalogDeck(ctx).execute(DECK);
  const { id } = await new ForkDeck(ctx).execute({ sourceDeckId: DECK, userId: LOCAL_USER_ID as UserId });
  const { result } = await renderServiceHook(() => usePublish(id), ctx);
  await waitFor(() => expect(result.current?.preview).toBeTruthy());
  return { ctx, id, result };
}

describe('usePublish', () => {
  it('publica com o título editado e depois retira', async () => {
    const { ctx, id, result } = await openPublish();
    expect(result.current.draft).toMatchObject({ title: 'Kanji JLPT N5 (minha)', authorName: '' });
    await act(async () => result.current.edit({ title: 'Kanji da Ana', authorName: 'Ana' }));
    await act(async () => expect(await result.current.publish()).toBe(true));
    expect(ctx.catalog.published[0]?.deck.title).toBe('Kanji da Ana');
    expect((await ctx.decks.findById(id))?.visibility).toBe('public');

    await act(async () => expect(await result.current.unpublish()).toBe(true));
    expect((await ctx.decks.findById(id))?.visibility).toBe('private');
  });

  it('sem nome de autor mostra o erro e não publica', async () => {
    const { ctx, result } = await openPublish();
    await act(async () => expect(await result.current.publish()).toBe(false));
    expect(result.current.error).toContain('nome de autor');
    expect(ctx.catalog.published).toEqual([]);
  });

  it('sem conta, avisa antes de preencher', async () => {
    const { result } = await openPublish(false);
    expect(result.current.preview?.signedIn).toBe(false);
  });
});

it('useReport envia o motivo escolhido', async () => {
  const ctx = newContext();
  await ctx.cloud.auth.signUp(ana);
  const { result } = await renderServiceHook(() => useReport(DECK), ctx);
  await waitFor(() => expect(result.current?.signedIn).toBe(true));
  await act(async () => result.current.setReason('copyright'));
  await act(async () => void (await result.current.send()));
  expect(result.current).toMatchObject({ sent: false, error: 'Conte de qual obra é o conteúdo.' });
  await act(async () => result.current.setDetails('Obra X'));
  await act(async () => void (await result.current.send()));
  expect(result.current).toMatchObject({ sent: true, error: null });
  expect(ctx.catalog.reports).toEqual([{ deckId: DECK, reason: 'copyright', details: 'Obra X' }]);
});
