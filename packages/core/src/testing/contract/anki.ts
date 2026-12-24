import { describe, expect, it } from 'vitest';
import type { AnkiCardLink, AnkiNoteLink, AnkiSource } from '../../anki/links';
import type { CardId, DeckId, NoteId } from '../../shared/ids';
import { anAnkiPackage } from '../ankiFixtures';
import type { MakeRepositories } from './types';

const D1 = 'd1' as DeckId;
const pkg = anAnkiPackage();

export function ankiContract(make: MakeRepositories): void {
  describe('ligação com o Anki', () => {
    it('guarda a origem, as notas e os cards como estavam no Anki', async () => {
      const { anki } = await make();
      const source: AnkiSource = { id: D1, decks: pkg.decks, noteTypes: pkg.noteTypes };
      const note: AnkiNoteLink = { id: 'n1' as NoteId, deckId: D1, note: pkg.notes[0]! };
      const card: AnkiCardLink = { id: 'n1:0', deckId: D1, cardId: 'c1' as CardId, card: pkg.cards[0]!, reviews: pkg.reviews };
      const kept: AnkiCardLink = { id: 'n1:2', deckId: D1, cardId: null, card: pkg.cards[2]!, reviews: [] };
      await anki.saveSource(source);
      await anki.saveNotes([note, { ...note, id: 'n2' as NoteId, deckId: 'd2' as DeckId }]);
      await anki.saveCards([card, kept]);
      await anki.saveCards([{ ...card, reviews: [] }]);

      expect(await anki.findSource(D1)).toEqual(source);
      expect(await anki.findSource('d2' as DeckId)).toBeNull();
      expect(await anki.findNotes(D1)).toEqual([note]);
      expect(await anki.findCards(D1)).toEqual([{ ...card, reviews: [] }, kept]);
    });

    it('esquece só as notas pedidas, com os cards delas', async () => {
      const { anki } = await make();
      const note: AnkiNoteLink = { id: 'n1' as NoteId, deckId: D1, note: pkg.notes[0]! };
      const card: AnkiCardLink = { id: 'n1:0', deckId: D1, cardId: null, card: pkg.cards[0]!, reviews: [] };
      const [similar, similarCard] = [{ ...note, id: 'n1:1' as NoteId }, { ...card, id: 'n1:1:0' }];
      await anki.saveSource({ id: D1, decks: [], noteTypes: [] });
      await anki.saveNotes([note, similar]);
      await anki.saveCards([card, { ...card, id: 'n1:12' }, similarCard]);

      await anki.deleteNotes(D1, [note.id]);
      expect(await anki.findNotes(D1)).toEqual([similar]);
      expect(await anki.findCards(D1)).toEqual([similarCard]);
      await anki.deleteSource(D1);
      expect(await anki.findSource(D1)).toBeNull();
    });

    it('participa da unidade de trabalho', async () => {
      const { anki, unitOfWork } = await make();
      const failed = unitOfWork.run(async (tx) => {
        await tx.anki.saveSource({ id: D1, decks: [], noteTypes: [] });
        throw new Error('falha');
      });
      await expect(failed).rejects.toThrow('falha');
      expect(await anki.findSource(D1)).toBeNull();
    });
  });
}
