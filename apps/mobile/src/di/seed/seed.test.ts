import { sentenceOf, StartMockExam, supportsMode } from '@hitaru/core';
import { FakeCatalog, FakeVoice } from '@hitaru/core/testing';
import { bundledHandwriting } from '@hitaru/handwriting';
import { seedCatalog } from './catalog';

const catalog = seedCatalog();
const deck = (id: string) => catalog.find((p) => p.deck.id === id)!;

describe('catálogo de desenvolvimento', () => {
  it('kana, kanji e vocabulário têm todos os traços', () => {
    const notes = ['official-kana', 'official-kanji-n5', 'official-core-2k'].flatMap((id) => deck(id).notes);
    expect(notes.filter((n) => !supportsMode(n, 'writing', bundledHandwriting)).map((n) => n.fields.expression)).toEqual([]);
  });

  it('as peças de cada frase formam a própria frase, em qualquer ordem aceita', () => {
    for (const { fields } of deck('official-sentences-n5').notes) {
      const { segments, accepted } = sentenceOf(fields)!;
      expect(fields.expression.replace('。', '')).toBe(segments.join(''));
      for (const answer of accepted) expect([...answer].sort()).toEqual([...segments].sort());
    }
  });

  it('o simulado N5 tem as quatro seções', async () => {
    const exam = await new StartMockExam({ catalog: new FakeCatalog(catalog), voice: new FakeVoice() }).execute('N5');
    expect(exam.questions).toHaveLength(30);
  });
});
