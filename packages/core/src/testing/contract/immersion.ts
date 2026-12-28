import { describe, expect, it } from 'vitest';
import type { CapturedPhrase } from '../../immersion/CapturedPhrase';
import type { ImmersionEntry } from '../../immersion/ImmersionEntry';
import type { WeeklyChallenge } from '../../immersion/WeeklyChallenge';
import type { CapturedPhraseId, ImmersionEntryId, NoteId } from '../../shared/ids';
import type { MakeRepositories } from './types';

const entry: ImmersionEntry = {
  id: 'e1' as ImmersionEntryId,
  kind: 'anime',
  title: `Obra 'com' "aspas"`,
  episode: 3,
  minutes: 24,
  comprehension: 'some',
  joinedChat: false,
  consumedAt: new Date(2026, 11, 19, 21, 0),
  createdAt: new Date(2026, 11, 20, 8, 0),
};

const phrase: CapturedPhrase = {
  id: 'f1' as CapturedPhraseId,
  entryId: entry.id,
  text: '魔法',
  reading: 'まほう',
  meaning: 'magia',
  timestamp: '18:27',
  noteId: null,
  createdAt: new Date(2026, 11, 20, 8, 5),
};

export function immersionContract(make: MakeRepositories): void {
  logContract(make);
  challengeContract(make);
  preferencesContract(make);
}

function logContract(make: MakeRepositories): void {
  describe('diário de imersão', () => {
    it('salva e atualiza registros, inclusive campos vazios', async () => {
      const { immersion } = await make();
      const id = 'e2' as ImmersionEntryId;
      const other: ImmersionEntry = { ...entry, id, kind: 'live', episode: null, comprehension: null, joinedChat: true };
      await immersion.save(entry);
      await immersion.save(other);
      await immersion.save({ ...entry, minutes: 30 });

      expect(await immersion.findById(entry.id)).toEqual({ ...entry, minutes: 30 });
      expect(await immersion.findAll()).toEqual([{ ...entry, minutes: 30 }, other]);
      expect(await immersion.findById('nada' as ImmersionEntryId)).toBeNull();

      await immersion.delete(entry.id);
      expect(await immersion.findAll()).toEqual([other]);
    });

    it('guarda frases por registro, na ordem de captura', async () => {
      const { phrases } = await make();
      const second = { ...phrase, id: 'f2' as CapturedPhraseId, timestamp: null };
      const elsewhere = { ...phrase, id: 'f3' as CapturedPhraseId, entryId: 'e9' as ImmersionEntryId };
      await phrases.saveMany([phrase, second, elsewhere]);
      await phrases.saveMany([{ ...phrase, noteId: 'n1' as NoteId }]);

      const updated = { ...phrase, noteId: 'n1' as NoteId };
      expect(await phrases.findByEntry(entry.id)).toEqual([updated, second]);
      expect(await phrases.findById(phrase.id)).toEqual(updated);
      expect(await phrases.findAll()).toEqual([updated, second, elsewhere]);

      await phrases.deleteMany([phrase.id, elsewhere.id]);
      expect(await phrases.findAll()).toEqual([second]);
    });
  });
}

function challengeContract(make: MakeRepositories): void {
  describe('desafio da semana', () => {
    it('guarda os desafios de cada semana, na ordem do sorteio', async () => {
      const { challenges } = await make();
      const first: WeeklyChallenge = {
        week: '2026-12-14',
        position: 0,
        type: 'sentences',
        theme: null,
        variant: 1,
        sentences: [],
      };
      const second: WeeklyChallenge = { ...first, position: 1, type: 'extraCards' };
      const written = { ...first, sentences: [{ text: '見ました。', writtenAt: new Date(2026, 11, 20) }] };
      await challenges.saveMany([second, first]);
      await challenges.saveMany([written]);

      expect(await challenges.findByWeek('2026-12-14')).toEqual([written, second]);
      expect(await challenges.findByWeek('2026-12-21')).toEqual([]);

      const earlier = { ...first, week: '2026-12-07' };
      await challenges.saveMany([earlier]);
      expect(await challenges.findAll()).toEqual([earlier, written, second]);
    });
  });
}

function preferencesContract(make: MakeRepositories): void {
  describe('preferências', () => {
    it('começa sem preferências e guarda a última', async () => {
      const { settings } = await make();
      const base = { weeklyGoalMinutes: 60, level: 'beginner' as const, challengesEnabled: true, challengeCount: null };
      const changed = { ...base, level: 'advanced' as const, challengesEnabled: false, challengeCount: 5 };
      expect(await settings.load()).toBeNull();
      await settings.save(base);
      expect(await settings.load()).toEqual(base);
      await settings.save(changed);
      expect(await settings.load()).toEqual(changed);
    });

    it('guarda quais avisos estão ligados', async () => {
      const { reminderSettings } = await make();
      expect(await reminderSettings.load()).toBeNull();
      await reminderSettings.save({ streak: true, challenge: false });
      await reminderSettings.save({ streak: false, challenge: true });
      expect(await reminderSettings.load()).toEqual({ streak: false, challenge: true });
    });

    it('guarda quantos cards novos por dia', async () => {
      const { studySettings } = await make();
      expect(await studySettings.load()).toBeNull();
      await studySettings.save({ newPerDay: 5 });
      await studySettings.save({ newPerDay: 20 });
      expect(await studySettings.load()).toEqual({ newPerDay: 20 });
    });
  });
}
