import { describe, expect, it } from 'vitest';
import type { Card } from '../../cards/Card';
import { newSrsState, type SrsState } from '../../review/SrsState';
import type { CardId, DeckId, NoteId } from '../../shared/ids';
import type { MakeRepositories } from './types';

const NOW = new Date(2026, 4, 10, 12, 0);
const D1 = 'd1' as DeckId;
const D2 = 'd2' as DeckId;

function aCard(id: string, overrides: Partial<Card> = {}, srs: Partial<SrsState> = {}): Card {
  return {
    id: id as CardId,
    noteId: `n-${id}` as NoteId,
    deckId: D1,
    template: 'recognition',
    srs: { ...newSrsState(NOW), ...srs },
    suspended: false,
    ...overrides,
  };
}

const reviewDue = (hoursAgo: number): Partial<SrsState> => ({
  phase: 'review',
  due: new Date(NOW.getTime() - hoursAgo * 3_600_000),
});

const ids = (cards: Card[]) => cards.map((c) => c.id);

export function cardContract(make: MakeRepositories): void {
  describe('cards', () => {
    stateContract(make);
    dueContract(make);
    newContract(make);
  });
}

function stateContract(make: MakeRepositories): void {
  it('preserva o estado de repetição e atualiza pelo id', async () => {
    const { cards } = await make();
    const card = aCard('a', { suspended: true }, {
      ...reviewDue(1),
      stability: 3.1262,
      difficulty: 7.2102,
      reps: 4,
      lapses: 1,
      scheduledDays: 12,
      learningStep: 1,
      lastReview: new Date(2026, 4, 1),
    });
    await cards.saveMany([aCard('a'), aCard('b', { deckId: D2 })]);
    await cards.saveMany([card]);

    expect(await cards.findById(card.id)).toEqual(card);
    expect(await cards.findById('x' as CardId)).toBeNull();
    expect(await cards.findByDeck(D1)).toEqual([card]);

    await cards.deleteMany([card.id]);
    expect(await cards.findByDeck(D1)).toEqual([]);
    expect(await cards.findByDeck(D2)).toHaveLength(1);
  });
}

function dueContract(make: MakeRepositories): void {
  it('devolve os vencidos por vencimento, filtrando deck, modo, suspensos e novos', async () => {
    const { cards } = await make();
    await cards.saveMany([
      aCard('recente', {}, reviewDue(1)),
      aCard('antigo', {}, reviewDue(5)),
      aCard('escrita', { template: 'writing' }, reviewDue(3)),
      aCard('futuro', {}, reviewDue(-1)),
      aCard('suspenso', { suspended: true }, reviewDue(9)),
      aCard('outro', { deckId: D2 }, reviewDue(9)),
      aCard('novo'),
    ]);

    expect(ids(await cards.findDue([D1], NOW, 10))).toEqual(['antigo', 'escrita', 'recente']);
    expect(ids(await cards.findDue([D1], NOW, 10, 'recognition'))).toEqual(['antigo', 'recente']);
    expect(ids(await cards.findDue([D1, D2], NOW, 1))).toEqual(['outro']);
    expect(await cards.findDue([], NOW, 10)).toEqual([]);
  });
}

function newContract(make: MakeRepositories): void {
  it('devolve os novos na ordem de criação, mesmo após atualizar', async () => {
    const { cards } = await make();
    await cards.saveMany([
      aCard('c'),
      aCard('a', { template: 'recall' }),
      aCard('b'),
      aCard('s', { suspended: true }),
      aCard('r', {}, reviewDue(1)),
    ]);
    await cards.saveMany([aCard('c')]);

    expect(ids(await cards.findNew([D1], 10))).toEqual(['c', 'a', 'b']);
    expect(ids(await cards.findNew([D1], 10, 'recognition'))).toEqual(['c', 'b']);
    expect(ids(await cards.findNew([D1], 1))).toEqual(['c']);
  });
}
