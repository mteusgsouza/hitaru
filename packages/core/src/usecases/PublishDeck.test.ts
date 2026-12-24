import { describe, expect, it } from 'vitest';
import { hitaruNoteType } from '../anki/hitaruNoteType';
import { IMMERSION_TAG } from '../catalog/publishable';
import { createOriginalDeck } from '../decks/deckFactory';
import { ForbiddenError } from '../shared/errors';
import type { DeckId, UserId } from '../shared/ids';
import { aNote, makeTestContext, vocabType } from '../testing';
import { GetPublishPreview } from './GetPublishPreview';
import { PublishDeck, UnpublishDeck } from './PublishDeck';
import { ReportDeck } from './ReportDeck';

const owner = 'user-1' as UserId;
const deckId = 'mine' as DeckId;
const input = { deckId, userId: owner, authorName: '  Yuki   M ' };

async function setup() {
  const ctx = makeTestContext();
  await ctx.decks.save(createOriginalDeck({ id: deckId, ownerId: owner, title: ' Viagem ', now: ctx.clock.now() }));
  await ctx.notes.saveMany([aNote(deckId, 1), aNote(deckId, 2)]);
  return ctx;
}

const publishedIds = (ctx: Awaited<ReturnType<typeof setup>>) => ctx.catalog.published.at(-1)?.notes.map((n) => n.id);

describe('PublishDeck', () => {
  it('torna o deck público e envia ao catálogo com o nome do autor', async () => {
    const ctx = await setup();
    const published = await new PublishDeck(ctx).execute({ ...input, title: ' Viagem a Kyoto ', description: 'Frases úteis' });

    expect(published).toMatchObject({ visibility: 'public', title: 'Viagem a Kyoto', description: 'Frases úteis', version: 1 });
    expect(await ctx.decks.findById(deckId)).toEqual(published);
    expect(ctx.catalog.author).toBe('Yuki M');
    expect(publishedIds(ctx)).toEqual(['note-1', 'note-2']);
  });

  it('usa a versão contada pelo servidor ao republicar', async () => {
    const ctx = await setup();
    await new PublishDeck(ctx).execute(input);
    expect((await new PublishDeck(ctx).execute(input)).version).toBe(2);
  });

  it('frases do diário e notas vindas do Anki ficam só com o usuário', async () => {
    const ctx = await setup();
    await ctx.notes.saveMany([{ ...aNote(deckId, 3), tags: [IMMERSION_TAG] }, aNote(deckId, 4)]);
    await ctx.anki.saveSource({ id: deckId, decks: [], noteTypes: [hitaruNoteType, vocabType] });
    const link = (n: number, noteTypeId: number) => ({
      id: aNote(deckId, n).id, deckId, note: { id: n, guid: `g${n}`, noteTypeId, mod: 1, tags: [], fields: [] },
    });
    // A nota 2 só passou pelo Anki; a 4 nasceu lá.
    await ctx.anki.saveNotes([link(2, hitaruNoteType.id), link(4, vocabType.id)]);

    expect(await new GetPublishPreview(ctx).execute(deckId, owner)).toMatchObject({ count: 2, kept: 2, signedIn: false });
    await new PublishDeck(ctx).execute(input);
    expect(publishedIds(ctx)).toEqual(['note-1', 'note-2']);
  });

  it('recusa um deck só com frases do diário', async () => {
    const ctx = await setup();
    await ctx.notes.saveMany([1, 2].map((n) => ({ ...aNote(deckId, n), tags: [IMMERSION_TAG] })));
    await expect(new PublishDeck(ctx).execute(input)).rejects.toMatchObject({ code: 'nothing_to_publish' });
    expect((await ctx.decks.findById(deckId))?.visibility).toBe('private');
  });

  it('impede publicar deck de outra pessoa, sem título ou com e-mail no lugar do nome', async () => {
    const useCase = new PublishDeck(await setup());
    await expect(useCase.execute({ ...input, userId: 'user-2' as UserId })).rejects.toBeInstanceOf(ForbiddenError);
    await expect(useCase.execute({ ...input, title: ' ' })).rejects.toMatchObject({ code: 'missing_title' });
    await expect(useCase.execute({ ...input, authorName: 'x' })).rejects.toMatchObject({ code: 'invalid_author' });
    await expect(useCase.execute({ ...input, authorName: 'ana@exemplo.com' })).rejects.toMatchObject({ code: 'invalid_author' });
  });

  it('se o servidor recusar, o deck continua privado', async () => {
    const ctx = await setup();
    ctx.catalog.publish = async () => Promise.reject(new Error('fora do ar'));
    await expect(new PublishDeck(ctx).execute(input)).rejects.toThrow('fora do ar');
    expect((await ctx.decks.findById(deckId))?.visibility).toBe('private');
  });

  it('tirar do catálogo volta o deck a privado', async () => {
    const ctx = await setup();
    await new PublishDeck(ctx).execute(input);
    await new UnpublishDeck(ctx).execute(deckId, owner);
    expect(ctx.catalog.withdrawn).toEqual([deckId]);
    expect((await ctx.decks.findById(deckId))?.visibility).toBe('private');
  });
});

describe('GetPublishPreview', () => {
  it('traz o nome já usado pela conta', async () => {
    const ctx = await setup();
    await ctx.cloud.auth.signUp({ email: 'ana@exemplo.com', password: 'mergulho-1' });
    ctx.catalog.author = 'Ana';
    expect(await new GetPublishPreview(ctx).execute(deckId, owner)).toMatchObject({ signedIn: true, authorName: 'Ana', kept: 0 });
  });
});

describe('ReportDeck', () => {
  it('direitos autorais exige dizer de qual obra; os outros motivos não', async () => {
    const ctx = await setup();
    const report = new ReportDeck(ctx);
    await expect(report.execute({ deckId, reason: 'copyright', details: ' ' })).rejects.toMatchObject({ code: 'missing_details' });
    await report.execute({ deckId, reason: 'spam', details: ' ' });
    expect(ctx.catalog.reports).toEqual([{ deckId, reason: 'spam', details: '' }]);
  });
});
