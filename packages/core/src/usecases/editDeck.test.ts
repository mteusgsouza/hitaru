import { describe, expect, it } from 'vitest';
import type { CardTemplate } from '../cards/Card';
import type { DeckId, UserId } from '../shared/ids';
import { makeTestContext } from '../testing/context';
import { anOfficialDeck } from '../testing/fixtures';
import { AddStudyMode } from './AddStudyMode';
import { AnswerCard } from './AnswerCard';
import { CapturePhrase } from './CapturePhrase';
import { CreateDeckFromEntry } from './CreateDeckFromEntry';
import { DeleteDeck } from './DeleteDeck';
import { DeleteEntry, DeletePhrase } from './DeleteEntry';
import { DeleteNote } from './DeleteNote';
import { GetDeckNotes } from './GetDeckNotes';
import { LogImmersion } from './LogImmersion';
import { SaveDeck } from './SaveDeck';
import { SaveNote } from './SaveNote';

const userId = 'local' as UserId;
const word = { expression: '日', reading: 'にち', meaning: 'dia' };

async function withDeck() {
  const ctx = makeTestContext();
  const deck = await new SaveDeck(ctx).execute({ userId, title: ' Meu deck ', category: 'vocabulary' });
  const save = new SaveNote(ctx);
  const input = { ...word, userId, deckId: deck.id };
  const templates = async () => (await ctx.cards.findByDeck(deck.id)).map((c) => c.template);
  return { ctx, deck, save, input, templates };
}

describe('SaveDeck', () => {
  it('cria um deck privado e edita sem perder o resto', async () => {
    const { ctx, deck } = await withDeck();
    expect(deck).toMatchObject({ title: 'Meu deck', ownerId: userId, visibility: 'private', origin: { kind: 'original' } });
    const edited = await new SaveDeck(ctx).execute({ id: deck.id, userId, title: 'Outro', description: 'x' });
    expect(edited).toMatchObject({ id: deck.id, title: 'Outro', description: 'x', category: 'vocabulary' });
    await expect(new SaveDeck(ctx).execute({ userId, title: ' ' })).rejects.toThrow('título');
  });

  it('não mexe em deck de outra pessoa', async () => {
    const { ctx, save, input } = await withDeck();
    const official = anOfficialDeck();
    await ctx.decks.save(official);
    await expect(new SaveDeck(ctx).execute({ id: official.id, userId, title: 'x' })).rejects.toThrow('próprios');
    await expect(save.execute({ ...input, deckId: official.id })).rejects.toThrow('próprios');
    await expect(new DeleteDeck(ctx).execute(official.id, userId)).rejects.toThrow('próprios');
  });
});

describe('SaveNote', () => {
  it('num deck vazio cria os modos básicos; depois segue os modos do deck', async () => {
    const { ctx, deck, save, input, templates } = await withDeck();
    await save.execute(input);
    expect(await templates()).toEqual(['recognition', 'recall']);
    await new AddStudyMode(ctx).execute(deck.id, 'speaking');
    await save.execute(input);
    expect(await templates()).toEqual<CardTemplate[]>(['recognition', 'recall', 'speaking', 'recognition', 'recall', 'speaking']);
  });

  it('editar mantém o progresso', async () => {
    const { ctx, deck, save, input } = await withDeck();
    const note = await save.execute(input);
    const [card] = await ctx.cards.findByDeck(deck.id);
    await new AnswerCard(ctx).execute({ cardId: card!.id, rating: 'good', durationMs: 1 });
    const answered = await ctx.cards.findById(card!.id);

    await save.execute({ ...input, id: note.id, meaning: 'dia, sol' });
    expect((await ctx.notes.findById(note.id))?.fields.meaning).toBe('dia, sol');
    expect(await ctx.cards.findById(card!.id)).toEqual(answered);
    expect(await ctx.cards.findByDeck(deck.id)).toHaveLength(2);
  });

  it('suspende o modo que o conteúdo novo não aceita e o devolve depois', async () => {
    const { ctx, deck, save, input } = await withDeck();
    const note = await save.execute(input);
    await new AddStudyMode(ctx).execute(deck.id, 'speaking');
    const suspended = async () => (await ctx.cards.findByDeck(deck.id)).filter((c) => c.suspended).map((c) => c.template);

    await save.execute({ ...input, id: note.id, reading: '' });
    expect(await suspended()).toEqual(['speaking']);
    await save.execute({ ...input, id: note.id });
    expect(await suspended()).toEqual([]);
  });

  it('valida o texto e as peças da frase', async () => {
    const { ctx, save, input } = await withDeck();
    await expect(save.execute({ ...input, expression: ' ' })).rejects.toThrow('japonês');
    await expect(save.execute({ ...input, meaning: '' })).rejects.toThrow('significado');
    const sentence = { ...input, expression: '水を飲む。' };
    await expect(save.execute({ ...sentence, segments: '水を飲む' })).rejects.toThrow('duas peças');
    await expect(save.execute({ ...sentence, segments: '水|を' })).rejects.toThrow('mesma frase');
    const note = await save.execute({ ...sentence, segments: '水 | を | 飲む' });
    expect(note.fields.extra).toEqual({ segments: '水|を|飲む' });
    await ctx.notes.saveMany([{ ...note, fields: { ...note.fields, extra: { ...note.fields.extra, distractors: 'が', example: 'x' } } }]);
    const cleared = await save.execute({ ...sentence, id: note.id, segments: '' });
    expect(cleared.fields.extra).toEqual({ example: 'x' });
  });
});

describe('apagar', () => {
  it('um item some de todos os modos e o histórico fica', async () => {
    const { ctx, deck, save, input } = await withDeck();
    const [note, other] = [await save.execute(input), await save.execute(input)];
    const [card] = await ctx.cards.findByDeck(deck.id);
    await new AnswerCard(ctx).execute({ cardId: card!.id, rating: 'good', durationMs: 1 });
    await new DeleteNote(ctx).execute(note.id, userId);

    expect((await new GetDeckNotes(ctx).execute(deck.id, userId)).notes).toEqual([other]);
    expect((await ctx.cards.findByDeck(deck.id)).every((c) => c.noteId === other.id)).toBe(true);
    expect(await ctx.reviewLogs.findByDeck(deck.id)).toHaveLength(1);
  });

  it('um deck publicado precisa sair do Explorar antes', async () => {
    const { ctx, deck, save, input } = await withDeck();
    await save.execute(input);
    await ctx.decks.save({ ...deck, visibility: 'public' });
    await expect(new DeleteDeck(ctx).execute(deck.id, userId)).rejects.toThrow('Explorar');
    await ctx.decks.save(deck);
    await new DeleteDeck(ctx).execute(deck.id, userId);
    expect(await ctx.decks.findAll()).toEqual([]);
    expect(await ctx.notes.findByDeck(deck.id)).toEqual([]);
    expect(await ctx.cards.findByDeck(deck.id)).toEqual([]);
  });

  it('apagar o deck libera as frases do diário; apagar o registro mantém os cards', async () => {
    const ctx = makeTestContext();
    const entry = await new LogImmersion(ctx).execute({ kind: 'anime', title: 'Obra', minutes: 24 });
    const phrase = await new CapturePhrase(ctx).execute({ entryId: entry.id, text: '魔法' });
    const input = { entryId: entry.id, phraseIds: [phrase.id], userId };
    const first = await new CreateDeckFromEntry(ctx).execute(input);
    await new DeleteDeck(ctx).execute(first.id, userId);
    expect((await ctx.phrases.findById(phrase.id))?.noteId).toBeNull();

    const second = await new CreateDeckFromEntry(ctx).execute(input);
    await new DeleteEntry(ctx).execute(entry.id);
    expect(await ctx.immersion.findAll()).toEqual([]);
    expect(await ctx.phrases.findAll()).toEqual([]);
    expect(await ctx.notes.findByDeck(second.id as DeckId)).toHaveLength(1);
  });

  it('tira uma frase do registro', async () => {
    const ctx = makeTestContext();
    const entry = await new LogImmersion(ctx).execute({ kind: 'anime', title: 'Obra', minutes: 24 });
    const phrase = await new CapturePhrase(ctx).execute({ entryId: entry.id, text: '魔法' });
    await new DeletePhrase(ctx).execute(phrase.id);
    expect(await ctx.phrases.findByEntry(entry.id)).toEqual([]);
  });
});
