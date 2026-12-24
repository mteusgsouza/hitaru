import type { AnkiPackage } from '../anki/AnkiPackage';
import type { CardId, DeckId, UserId } from '../shared/ids';
import { AnswerCard } from '../usecases/AnswerCard';
import { ExportAnkiDeck } from '../usecases/ExportAnkiDeck';
import { ImportAnkiPackage } from '../usecases/ImportAnkiPackage';
import { PreviewAnkiImport } from '../usecases/PreviewAnkiImport';
import { anAnkiPackage } from './ankiFixtures';
import { makeTestContext, type TestContext } from './context';
import { aDeckPackage } from './fixtures';

export const ankiUser = 'u' as UserId;

/** Prévia com os campos sugeridos e importação. */
export async function importPackage(ctx: TestContext, pkg: AnkiPackage) {
  const preview = await new PreviewAnkiImport(ctx).execute(await ctx.ankiCodec.write(pkg));
  const mappings = new Map(preview.noteTypes.map((t) => [t.id, t.mapping]));
  return new ImportAnkiPackage(ctx).execute({ pkg: preview.pkg, mappings, userId: ankiUser });
}

export const exported = async (ctx: TestContext, id: DeckId) =>
  ctx.ankiCodec.read((await new ExportAnkiDeck(ctx).execute(id)).bytes);

/** Contexto com o pacote de exemplo já importado. */
export async function importedDeck() {
  const ctx = makeTestContext([aDeckPackage(2)]);
  const { decks } = await importPackage(ctx, anAnkiPackage());
  const deck = decks[0]!;
  const cards = await ctx.cards.findByDeck(deck.id);
  return { ctx, deck, cards, studied: cards.find((c) => c.srs.phase === 'review')! };
}

export const answer = (ctx: TestContext, cardId: CardId) =>
  new AnswerCard(ctx).execute({ cardId, rating: 'good', durationMs: 3000 });
