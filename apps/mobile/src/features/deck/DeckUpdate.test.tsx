import { AddCatalogDeck, BundledCatalog, type DeckId } from '@hitaru/core';
import { aDeckPackage } from '@hitaru/core/testing';
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { newContext } from '@/testing/renderServiceHook';
import { renderWithServices } from '@/testing/renderWithServices';
import { DeckUpdate } from './DeckUpdate';

const DECK = 'deck-n5' as DeckId;

it('oferece a versão nova, atualiza e some', async () => {
  const ctx = newContext(3);
  await new AddCatalogDeck(ctx).execute(DECK);
  const newer = aDeckPackage(4);
  const catalog = new BundledCatalog([{ ...newer, deck: { ...newer.deck, version: 4 } }]);
  Object.assign(ctx.catalog, { download: catalog.download, latestVersion: catalog.latestVersion });
  const onUpdated = jest.fn(async () => {});
  await renderWithServices(<DeckUpdate deckId={DECK} onUpdated={onUpdated} />, ctx);

  await fireEvent.press(await screen.findByText('Atualizar deck'));
  await waitFor(() => expect(screen.queryByText('Atualizar deck')).toBeNull());
  expect(onUpdated).toHaveBeenCalled();
  expect(await ctx.notes.findByDeck(DECK)).toHaveLength(4);
});
