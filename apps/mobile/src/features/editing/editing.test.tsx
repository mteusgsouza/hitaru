import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useDeckForm } from './useDeckForm';
import { useDeckNotes } from './useDeckNotes';
import { useNoteForm } from './useNoteForm';

async function withDeck() {
  const ctx = newContext();
  const form = await renderServiceHook(() => useDeckForm(), ctx);
  await waitFor(() => expect(form.result.current?.draft).toBeTruthy());
  await act(async () => form.result.current.patch({ title: 'Meu' }));
  await act(async () => void (await form.result.current.save()));
  const [deck] = await ctx.decks.findAll();
  return { ctx, deckId: deck!.id };
}

describe('criar e editar', () => {
  it('adiciona um card com ajuda do dicionário e deixa o formulário pronto para outro', async () => {
    const { ctx, deckId } = await withDeck();
    const { result } = await renderServiceHook(() => useNoteForm({ deckId, expression: '魔法' }), ctx);
    await waitFor(() => expect(result.current?.draft).toMatchObject({ reading: 'まほう', meaning: 'magia' }));
    await act(async () => void (await result.current.save()));
    expect(result.current).toMatchObject({ added: 1, draft: { expression: '', reading: '', meaning: '' } });

    await act(async () => result.current.patch({ expression: '旅', meaning: 'jornada' }));
    await act(async () => result.current.fillFromDictionary());
    expect(result.current.draft).toMatchObject({ reading: 'たび', meaning: 'jornada' });
    expect(await ctx.cards.findByDeck(deckId)).toHaveLength(2);
  });

  it('mostra o erro e mantém o que foi digitado', async () => {
    const { ctx, deckId } = await withDeck();
    const { result } = await renderServiceHook(() => useNoteForm({ deckId }), ctx);
    await waitFor(() => expect(result.current?.draft).toBeTruthy());
    await act(async () => result.current.patch({ expression: '猫' }));
    await act(async () => void (await result.current.save()));
    expect(result.current.error).toContain('significado');
    expect(result.current.draft?.expression).toBe('猫');
  });

  it('busca, edita e apaga', async () => {
    const { ctx, deckId } = await withDeck();
    const add = await renderServiceHook(() => useNoteForm({ deckId }), ctx);
    await waitFor(() => expect(add.result.current?.draft).toBeTruthy());
    for (const [expression, meaning] of [['猫', 'Gato'], ['犬', 'cão']]) {
      await act(async () => add.result.current.patch({ expression, meaning }));
      await act(async () => void (await add.result.current.save()));
    }
    const list = await renderServiceHook(() => useDeckNotes(deckId), ctx);
    await waitFor(() => expect(list.result.current?.total).toBe(2));
    await act(async () => list.result.current.setQuery('gato'));
    expect(list.result.current.notes.map((n) => n.fields.expression)).toEqual(['猫']);

    const noteId = list.result.current.notes[0]!.id;
    const edit = await renderServiceHook(() => useNoteForm({ deckId, noteId }), ctx);
    await waitFor(() => expect(edit.result.current?.draft?.expression).toBe('猫'));
    await act(async () => void (await edit.result.current.remove()));
    expect((await ctx.notes.findByDeck(deckId)).map((n) => n.fields.expression)).toEqual(['犬']);

    const deck = await renderServiceHook(() => useDeckForm(deckId), ctx);
    await waitFor(() => expect(deck.result.current?.draft?.title).toBe('Meu'));
    await act(async () => void (await deck.result.current.remove()));
    expect(await ctx.decks.findAll()).toEqual([]);
  });
});
