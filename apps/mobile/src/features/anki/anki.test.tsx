import { AddCatalogDeck, type DeckId } from '@hitaru/core';
import { anAnkiPackage } from '@hitaru/core/testing';
import { act, waitFor } from '@testing-library/react-native';
import { newContext, renderServiceHook } from '@/testing/renderServiceHook';
import { useAnkiDeck } from './useAnkiDeck';
import { useAnkiImport } from './useAnkiImport';

const DECK = 'deck-n5' as DeckId;
const TYPE = 301;

async function picked() {
  const ctx = newContext();
  ctx.files.next = { name: 'deck.apkg', bytes: await ctx.ankiCodec.write(anAnkiPackage()) };
  const { result } = await renderServiceHook(useAnkiImport, ctx);
  await waitFor(() => expect(result.current).not.toBeNull());
  await act(async () => void (await result.current.pick()));
  return { ctx, result };
}

describe('useAnkiImport', () => {
  it('mostra o conteúdo e só grava ao confirmar', async () => {
    const { ctx, result } = await picked();
    expect(result.current.preview?.decks).toEqual([{ title: 'Japonês', noteCount: 2 }]);
    expect(await ctx.decks.findAll()).toHaveLength(0);

    await act(async () => void (await result.current.confirm()));
    expect(result.current.result).toMatchObject({ added: 2, matched: 0 });
    expect(await ctx.decks.findAll()).toHaveLength(1);
  });

  it('trocar um campo libera o papel que ele tinha', async () => {
    const { result } = await picked();
    await act(async () => result.current.setField(TYPE, 'meaning', 2));
    expect(result.current.mappings.get(TYPE)).toEqual({ expression: 1, reading: null, meaning: 2 });
    await act(async () => result.current.setField(TYPE, 'expression', null));
    expect(result.current.mappings.get(TYPE)?.expression).toBe(1);
  });

  it('desistir de escolher não muda nada', async () => {
    const { result } = await renderServiceHook(useAnkiImport, newContext());
    await waitFor(() => expect(result.current).not.toBeNull());
    await act(async () => void (await result.current.pick()));
    expect(result.current).toMatchObject({ preview: null, error: null });
  });
});

describe('useAnkiDeck', () => {
  it('exporta o arquivo e explica por que não sincroniza', async () => {
    const ctx = newContext();
    await new AddCatalogDeck(ctx).execute(DECK);
    ctx.ankiClient.access = 'unreachable';
    const { result } = await renderServiceHook(() => useAnkiDeck(DECK, async () => {}), ctx);
    await waitFor(() => expect(result.current?.appName).toBe('Anki'));

    await act(async () => void (await result.current.exportDeck()));
    expect(ctx.files.delivered.map((f) => f.name)).toEqual(['Kanji JLPT N5.apkg']);
    expect(result.current.message).toBe('6 cards exportados com o progresso.');

    await act(async () => void (await result.current.sync()));
    expect(result.current.error).toContain('AnkiConnect');
  });
});
