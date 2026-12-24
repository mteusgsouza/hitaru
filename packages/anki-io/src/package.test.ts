import { ankiDay, type AnkiPackage, type UserId } from '@hitaru/core';
import {
  AddCatalogDeck, AnswerCard, ExportAnkiDeck, ImportAnkiPackage, PreviewAnkiImport,
} from '@hitaru/core';
import { aDeckPackage, ANKI_NOW, anAnkiCard, anAnkiPackage, FixedClock, makeTestContext } from '@hitaru/core/testing';
import { strToU8, unzipSync, zipSync } from 'fflate';
import { decompress } from 'fzstd';
import { describe, expect, it, vi } from 'vitest';
import { createAnkiCodec } from './createCodec';
import { modernPackage } from './testing/modernPackage';
import { openNodeSqlite } from './testing/nodeSqlite';
import { withoutUnicase } from './unicase';

const clock = new FixedClock(ANKI_NOW);
const codec = createAnkiCodec(openNodeSqlite, clock);

/** Sem a definição completa dos tipos de nota, que a escrita acrescenta. */
const plain = ({ noteTypes, decks, ...rest }: AnkiPackage) => ({
  ...rest,
  decks: decks.filter((d) => d.id !== 1),
  noteTypes: noteTypes.map(({ id, name, cloze, fields, templates, css }) => ({ id, name, cloze, fields, templates, css })),
  mediaCount: 0,
});

describe('escrever e ler .apkg', () => {
  it('devolve a mesma coleção: GUIDs, agendamento e histórico', async () => {
    const pkg = anAnkiPackage();
    expect(plain(await codec.read(await codec.write(pkg)))).toEqual(plain(pkg));
  });

  it('aceita card muito atrasado e aprendendo', async () => {
    const seconds = Math.floor(ANKI_NOW.getTime() / 1000);
    const cards = [
      anAnkiCard({ type: 2, queue: 2, due: ankiDay(ANKI_NOW) - 900, ivl: 3 }),
      anAnkiCard({ id: 2, ord: 1, type: 1, queue: 1, due: seconds + 600, left: 1 }),
    ];
    expect((await codec.read(await codec.write({ ...anAnkiPackage(), cards }))).cards).toEqual([cards[1], cards[0]]);
  });

  it('grava o que o Anki espera encontrar', async () => {
    const files = unzipSync(await codec.write(anAnkiPackage()));
    expect(Object.keys(files).sort()).toEqual(['collection.anki21', 'media', 'meta']);
    const db = await openNodeSqlite(files['collection.anki21']);
    const [note] = await db.all<Record<string, unknown>>('SELECT tags, sfld, csum FROM notes WHERE id = 1002');
    // Primeiros 8 dígitos do SHA-1 de "2".
    expect(note).toEqual({ tags: ' n5 ', sfld: 2, csum: 0xda4b9237 });
    const [col] = await db.all<{ ver: number; decks: string; models: string }>('SELECT ver, decks, models FROM col');
    expect(col?.ver).toBe(11);
    expect(Object.keys(JSON.parse(col!.decks) as object)).toEqual(['1', '501']);
    const [due] = await db.all<{ low: number }>('SELECT min(due) AS low FROM cards');
    expect(due?.low).toBeGreaterThanOrEqual(0);
    await db.close();
  });

  it('separa respostas gravadas no mesmo milissegundo', async () => {
    const pkg = anAnkiPackage();
    pkg.reviews.push({ ...pkg.reviews[0]!, cardId: 2003 });
    const { reviews } = await codec.read(await codec.write(pkg));
    expect(reviews).toHaveLength(4);
  });
});

describe('ler o que o Anki exporta', () => {
  it('formato atual: anki21b, zstd, protobuf e collation do Anki', async () => {
    const pkg = await codec.read(await modernPackage());
    expect(pkg.mediaCount).toBe(2);
    expect(pkg.decks.map((d) => d.name)).toContain('Core::Parte 1');
    expect(pkg.noteTypes).toMatchObject([
      {
        id: 55, name: 'Core', cloze: false, css: '.card{color:red}', fields: ['Word', 'Meaning'],
        templates: [{ name: 'Card 1', front: '{{Word}}', back: '{{FrontSide}}<hr>{{Meaning}}' }],
        source: { mod: 123, sortf: 1, flds: [{ font: 'Noto Sans', size: 32 }, { rtl: true }] },
      },
    ]);
    expect(pkg.notes).toEqual([{ id: 900, guid: 'k%Q1', noteTypeId: 55, mod: 456, tags: ['a', 'b'], fields: ['猫', 'gato'] }]);
    expect(pkg.cards).toMatchObject([{ id: 901, due: ankiDay(ANKI_NOW) + 3, reps: 5, data: '{"s":9.5,"d":4}' }]);
    expect(pkg.reviews).toHaveLength(1);
  });

  it('dispensa a collation que só existe no Anki', async () => {
    const collection = decompress(unzipSync(await modernPackage())['collection.anki21b']!);
    const names = async (bytes: Uint8Array) => {
      const db = await openNodeSqlite(bytes);
      return db.all('SELECT name FROM notetypes ORDER BY name').finally(() => db.close());
    };
    await expect(names(collection)).rejects.toThrow('unicase');
    expect(await names(withoutUnicase(collection))).toEqual([{ name: 'Core' }]);
  });

  it('o formato atual sobrevive à regravação no formato compatível', async () => {
    const pkg = await codec.read(await modernPackage());
    expect({ ...(await codec.read(await codec.write(pkg))), mediaCount: 2 }).toMatchObject({
      ...pkg,
      decks: [{ id: 1 }, { id: 77, name: 'Core::Parte 1' }],
      noteTypes: plain(pkg).noteTypes,
    });
  });

  it('card em deck filtrado volta para o deck e o vencimento de origem', async () => {
    const files = unzipSync(await codec.write(anAnkiPackage()));
    const db = await openNodeSqlite(files['collection.anki21']);
    await db.exec('UPDATE cards SET odid = did, odue = due, did = 999, due = -100000, queue = 1 WHERE id = 2001');
    const bytes = zipSync({ 'collection.anki21': await db.serialize() });
    await db.close();
    expect((await codec.read(bytes)).cards[0]).toEqual(anAnkiPackage().cards[0]);
  });

  it('explica quando o arquivo não serve', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const broken = [strToU8('oi'), zipSync({ 'a.txt': strToU8('x') }), zipSync({ 'collection.anki2': strToU8('x') })];
    for (const bytes of broken) await expect(codec.read(bytes)).rejects.toThrow('não é um .apkg válido');
  });
});

describe('ida e volta completa pelo app', () => {
  async function importInto(ctx: ReturnType<typeof makeTestContext>, bytes: Uint8Array) {
    const deps = { ...ctx, ankiCodec: codec };
    const { pkg, noteTypes } = await new PreviewAnkiImport(deps).execute(bytes);
    const mappings = new Map(noteTypes.map((t) => [t.id, t.mapping]));
    const { decks } = await new ImportAnkiPackage(deps).execute({ pkg, mappings, userId: 'u' as UserId });
    return { deps, deck: decks[0]!, pkg };
  }

  it('importa, estuda e exporta sem perder progresso', async () => {
    const { deps, deck, pkg } = await importInto(makeTestContext(), await modernPackage());
    expect(deck.title).toBe('Core');
    const [card] = await deps.cards.findByDeck(deck.id);
    await new AnswerCard(deps).execute({ cardId: card!.id, rating: 'good', durationMs: 2000 });

    const out = await codec.read((await new ExportAnkiDeck(deps).execute(deck.id)).bytes);
    expect(out.notes).toEqual(pkg.notes);
    expect(out.cards).toMatchObject([{ id: 901, noteId: 900, deckId: 77, reps: 6, type: 2 }]);
    expect(JSON.parse(out.cards[0]!.data)).toMatchObject({ s: 9.5, d: 4 });
    expect(out.reviews.map((r) => r.ease)).toEqual([3, 3]);
    expect(out.reviews[0]).toEqual(pkg.reviews[0]);
  });

  it('um deck do app vai para o Anki e volta com os mesmos modos', async () => {
    const ctx = makeTestContext([aDeckPackage(2)]);
    const deck = await new AddCatalogDeck(ctx).execute(aDeckPackage().deck.id);
    const { bytes } = await new ExportAnkiDeck({ ...ctx, ankiCodec: codec }).execute(deck.id);
    const other = await importInto(makeTestContext(), bytes);
    const modes = (await other.deps.cards.findByDeck(other.deck.id)).map((c) => c.template);
    expect(modes.sort()).toEqual(['recognition', 'recognition', 'writing', 'writing']);
  });
});
