import { describe, expect, it } from 'vitest';
import { forkOf } from '../../decks/deckFactory';
import type { DeckId, NoteId, TrainingPlanId, UserId } from '../../shared/ids';
import type { TrainingPlan } from '../../training/TrainingPlan';
import { aNote, anOfficialDeck } from '../fixtures';
import type { MakeRepositories } from './types';

export function contentContract(make: MakeRepositories): void {
  deckContract(make);
  noteContract(make);
  planContract(make);
}

function deckContract(make: MakeRepositories): void {
  describe('decks', () => {
    it('salva, atualiza e apaga', async () => {
      const { decks } = await make();
      const official = anOfficialDeck();
      const fork = forkOf(official, 'fork' as DeckId, 'local' as UserId, new Date(2026, 4, 2));
      await decks.save(official);
      await decks.save(fork);

      expect(await decks.findById(fork.id)).toEqual(fork);
      expect(await decks.findAll()).toEqual([official, fork]);

      await decks.delete(official.id);
      expect(await decks.findById(official.id)).toBeNull();
      expect(await decks.findAll()).toEqual([fork]);
    });

    it('guarda o limite de novos por deck inteiro', async () => {
      const { decks } = await make();
      const deck = anOfficialDeck();
      const limits = { newScope: 'deck' as const, reviewsPerDay: 50 };
      await decks.save(deck);
      await decks.save({ ...deck, limits });

      expect((await decks.findById(deck.id))?.limits).toEqual(limits);
    });
  });
}

function noteContract(make: MakeRepositories): void {
  describe('notas', () => {
    it('salva em lote, atualiza sem mudar a ordem e separa por deck', async () => {
      const { notes } = await make();
      const deckId = 'd1' as DeckId;
      const rich = {
        ...aNote(deckId, 1),
        fields: { expression: '食べる', reading: 'たべる', meaning: `comer 'muito' "já"`, extra: { ex: 'パンを食べる。' } },
        tags: ['verbo'],
        sourceNoteId: 'origem' as NoteId,
      };
      await notes.saveMany([rich, aNote(deckId, 2), aNote('d2' as DeckId, 3)]);
      await notes.saveMany([{ ...rich, tags: ['editada'] }]);
      await notes.saveMany([]);

      expect(await notes.findByDeck(deckId)).toEqual([{ ...rich, tags: ['editada'] }, aNote(deckId, 2)]);
      expect(await notes.findById(aNote(deckId, 2).id)).toEqual(aNote(deckId, 2));

      await notes.deleteMany([rich.id]);
      expect(await notes.findById(rich.id)).toBeNull();
      expect(await notes.findByDeck(deckId)).toEqual([aNote(deckId, 2)]);
    });

    it('acha pelo GUID em qualquer deck', async () => {
      const { notes } = await make();
      const [a, b, c] = [aNote('d1' as DeckId, 1), aNote('d1' as DeckId, 2), aNote('d2' as DeckId, 3)];
      await notes.saveMany([a, b, c]);

      expect(await notes.findByGuids([a.guid, c.guid, 'nenhum'])).toEqual([a, c]);
      expect(await notes.findByGuids([])).toEqual([]);
    });
  });
}

function planContract(make: MakeRepositories): void {
  describe('planos de treino', () => {
    it('salva, atualiza e apaga', async () => {
      const { plans } = await make();
      const plan: TrainingPlan = {
        id: 'p1' as TrainingPlanId,
        name: 'Kanji',
        deckIds: ['d1' as DeckId],
        weekdays: [1, 3, 5],
        time: '19:00',
        durationMinutes: 20,
        remindBeforeMinutes: 10,
      };
      await plans.save(plan);
      await plans.save({ ...plan, remindBeforeMinutes: null, deckIds: [] });

      expect(await plans.findAll()).toEqual([{ ...plan, remindBeforeMinutes: null, deckIds: [] }]);
      await plans.delete(plan.id);
      expect(await plans.findAll()).toEqual([]);
    });
  });
}
