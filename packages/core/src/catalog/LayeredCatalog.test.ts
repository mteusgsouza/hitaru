import { expect, it } from 'vitest';
import type { DeckId } from '../shared/ids';
import { aDeckPackage, anOfficialDeck, FakeCatalog } from '../testing';
import { BundledCatalog } from './BundledCatalog';
import { LayeredCatalog } from './LayeredCatalog';

const community = { ...aDeckPackage(1), deck: anOfficialDeck({ id: 'viagem' as DeckId, origin: { kind: 'original' } }), authorName: 'Yuki' };
const bundled = new BundledCatalog([aDeckPackage(3)]);

it('junta os decks do app aos do servidor, sem repetir', async () => {
  const catalog = new LayeredCatalog(bundled, new FakeCatalog([aDeckPackage(1), community]));
  const { decks, complete } = await catalog.search({});
  expect(decks.map((d) => [d.id, d.cardCount, d.authorName])).toEqual([['deck-n5', 3, null], ['viagem', 1, 'Yuki']]);
  expect(complete).toBe(true);
  expect((await catalog.download(aDeckPackage().deck.id)).notes).toHaveLength(3);
  expect((await catalog.download(community.deck.id)).authorName).toBe('Yuki');
});

it('com o servidor fora do ar, avisa e segue com os do app', async () => {
  const remote = new FakeCatalog();
  remote.search = async () => Promise.reject(new Error('fora do ar'));
  const { decks, complete } = await new LayeredCatalog(bundled, remote).search({});
  expect(decks.map((d) => d.id)).toEqual(['deck-n5']);
  expect(complete).toBe(false);
});

it('sem servidor, tudo que é do app funciona e publicar é recusado', async () => {
  const catalog = new LayeredCatalog(bundled, null);
  expect((await catalog.search({})).complete).toBe(true);
  await expect(catalog.download('outro' as DeckId)).rejects.toMatchObject({ code: 'not_found' });
  await expect(catalog.publish(community, 'Yuki')).rejects.toMatchObject({ code: 'no_cloud' });
});
