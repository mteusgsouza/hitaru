import { describe, expect, it } from 'vitest';
import type { Card } from '../cards/Card';
import { RELATION_FIELDS, wordsToText } from '../exercises/relatedWords';
import { newSrsState } from '../review/SrsState';
import type { CardId, DeckId, NoteId } from '../shared/ids';
import { ANKI_NOW, anAnkiCard, anAnkiReview, vocabType } from '../testing';
import { ankiDay, dateOfAnkiDay } from './days';
import { guessMapping } from './fieldMapping';
import { fieldsFromHitaru, hitaruFields, hitaruNoteType, isHitaruNoteType, ordOfMode } from './hitaruNoteType';
import { logsFromAnki, reviewsFromLogs, unknownReviews } from './reviews';
import { ankiFromSrs, memoryFromSm2, srsFromAnki } from './schedule';
import { modesOfTemplates } from './templateModes';
import { cleanText, furiganaReading } from './text';

const card: Card = {
  id: 'c' as CardId, noteId: 'n' as NoteId, deckId: 'd' as DeckId, template: 'recognition',
  srs: newSrsState(ANKI_NOW), suspended: false,
};

describe('texto dos campos', () => {
  it('tira HTML, mídia, furigana e cloze', () => {
    expect(cleanText('<div>私は 食[た]べる</div>[sound:x.mp3]<br>a &lt;b&gt;&nbsp;&#12354;')).toBe('私は食べる a <b> あ');
    expect(cleanText('<ruby>水<rt>みず</rt></ruby>を{{c1::飲む::verbo}}')).toBe('水を飲む');
    expect(furiganaReading(' 食[た]べ 物[もの]')).toBe('たべもの');
    expect(furiganaReading('nota [1]')).toBe('');
  });
});

describe('sugestão de campos', () => {
  const type = (fields: string[]) => ({ ...vocabType, fields });

  it('usa o nome dos campos', () => {
    const samples = [['1', '食べる', 'たべる', 'comer', '[sound:a.mp3]']];
    expect(guessMapping(vocabType, samples)).toEqual({ expression: 1, reading: 2, meaning: 3 });
  });

  it('usa o conteúdo quando o nome não ajuda ou engana', () => {
    expect(guessMapping(type(['Front', 'Back']), [['to eat', '食べる'], ['water', '水']])).toEqual({
      expression: 1, reading: null, meaning: 0,
    });
    expect(guessMapping(type(['A', 'B', 'C']), [['水', 'みず', 'water']])).toEqual({ expression: 0, reading: 1, meaning: 2 });
  });
});

describe('modelos de card → modos', () => {
  const mapping = { expression: 1, reading: 2, meaning: 3 };

  it('reconhece pela frente do card e deixa de fora o que não tem modo', () => {
    expect(modesOfTemplates(vocabType, mapping)).toEqual(['recognition', 'recall', null]);
  });

  it('não repete modo, e o cloze vira um só', () => {
    const twice = { ...vocabType, templates: [vocabType.templates[0]!, vocabType.templates[0]!] };
    expect(modesOfTemplates(twice, mapping)).toEqual(['recognition', null]);
    expect(modesOfTemplates({ ...vocabType, cloze: true }, mapping)).toEqual(['recognition']);
    expect(modesOfTemplates(hitaruNoteType, mapping)).toEqual(['recognition', 'recall', 'writing', 'speaking', 'building', 'listening', 'relating']);
  });

  it('as palavras relacionadas vão e voltam, também num tipo de nota de antes do modo', () => {
    const word = { expression: '早い', reading: 'はやい', meaning: 'cedo; rápido' };
    const other = { expression: '赤い', reading: 'あかい', meaning: 'vermelho' };
    const extra = {
      [RELATION_FIELDS.relation]: 'synonym', [RELATION_FIELDS.right]: wordsToText([word, other]),
      [RELATION_FIELDS.wrong]: wordsToText([other, word]), [RELATION_FIELDS.tip]: 'dica',
    };
    const fields = { expression: '速い', reading: 'はやい', meaning: 'rápido', extra };
    const older = { ...hitaruNoteType, fields: hitaruNoteType.fields.filter((f) => !/^(use_relating|relat|related|unrelated)/.test(f)) };
    expect(older.fields.length).toBeLessThan(hitaruNoteType.fields.length);
    for (const type of [hitaruNoteType, older]) {
      expect(fieldsFromHitaru(type, hitaruFields(fields, ['relating'], type))).toEqual(fields);
      expect(isHitaruNoteType(type)).toBe(true);
    }
  });

  it('um arquivo exportado antes do modo Ouvir continua sendo do Hitaru', () => {
    const older = {
      ...hitaruNoteType,
      fields: hitaruNoteType.fields.filter((f) => f !== 'use_listening'),
      templates: hitaruNoteType.templates.filter((t) => t.name !== 'listening'),
    };
    expect(isHitaruNoteType(older)).toBe(true);
    expect(ordOfMode('listening', older)).toBe(-1);
    expect(isHitaruNoteType(vocabType)).toBe(false);
  });
});

describe('agendamento', () => {
  it('o dia do Anki vira às 4h', () => {
    const day = ankiDay(new Date(2026, 11, 20, 4, 0));
    expect(ankiDay(new Date(2026, 11, 20, 3, 59))).toBe(day - 1);
    expect(ankiDay(new Date(2026, 11, 21, 3, 59))).toBe(day);
    expect(dateOfAnkiDay(day)).toEqual(new Date(2026, 11, 20, 4, 0));
  });

  it('lê revisão com FSRS e reaprendizado', () => {
    const due = ankiDay(ANKI_NOW) + 6;
    const review = anAnkiCard({ type: 2, queue: 2, due, ivl: 12, reps: 3, lapses: 1, data: '{"s":14.5,"d":6.2}' });
    expect(srsFromAnki(review, [anAnkiReview()], ANKI_NOW)).toEqual({
      phase: 'review', due: dateOfAnkiDay(due), stability: 14.5, difficulty: 6.2, reps: 3, lapses: 1,
      scheduledDays: 12, learningStep: 0, lastReview: new Date(anAnkiReview().id),
    });
    const seconds = Math.floor(ANKI_NOW.getTime() / 1000) + 300;
    const relearning = srsFromAnki(anAnkiCard({ type: 3, queue: 1, due: seconds, ivl: 1, left: 1001 }), [], ANKI_NOW);
    expect(relearning).toMatchObject({ phase: 'relearning', due: new Date(seconds * 1000), learningStep: 0 });
  });

  it('sem FSRS, estima a memória pelo intervalo e pela facilidade', () => {
    const easy = memoryFromSm2(2800, 30);
    const hard = memoryFromSm2(1500, 30);
    expect(easy.stability).toBe(30);
    expect(hard.difficulty).toBeGreaterThan(easy.difficulty);
    expect(memoryFromSm2(1300, 5000).difficulty).toBeLessThanOrEqual(10);
  });

  it('escreve o estado novo sem apagar o que só o Anki conhece', () => {
    const base = anAnkiCard({ type: 2, queue: 2, ivl: 12, factor: 2350, reps: 3, flags: 2, data: '{"pos":7,"s":1,"cd":"x"}' });
    const srs = { ...srsFromAnki(base, [], ANKI_NOW), stability: 20.12346, difficulty: 5, reps: 4, scheduledDays: 20, lastReview: ANKI_NOW };
    const written = ankiFromSrs(base, { ...srs, due: new Date(2027, 0, 9, 10, 0) });
    expect(written).toMatchObject({ type: 2, queue: 2, due: ankiDay(new Date(2027, 0, 9, 10)), ivl: 20, factor: 2350, reps: 4, flags: 2 });
    expect(JSON.parse(written.data)).toEqual({ pos: 7, s: 20.1235, d: 5, cd: 'x', lrt: ANKI_NOW.getTime() / 1000 });
    expect(ankiFromSrs({ ...base, queue: -1 }, srs).queue).toBe(-1);
  });
});

describe('histórico', () => {
  it('ida e volta pelo revlog mantém resposta, fase, hora e intervalo', () => {
    const reviews = [
      anAnkiReview({ id: 1_000_000, type: 0, ivl: -600 }),
      anAnkiReview({ id: 2_000_000, type: 0, ease: 1 }),
      anAnkiReview({ id: 3_000_000, type: 4, ease: 0 }),
      anAnkiReview({ id: 4_000_000, ease: 4 }),
    ];
    const logs = logsFromAnki(reviews, card, true);
    expect(logs.map((l) => [l.rating, l.phaseBefore])).toEqual([['good', 'new'], ['again', 'learning'], ['easy', 'review']]);
    const back = reviewsFromLogs(logs, 2001, [], card.srs);
    expect(back.map((r) => [r.id, r.ease, r.ivl, r.type, r.time])).toEqual(
      [reviews[0]!, reviews[1]!, reviews[3]!].map((r) => [r.id, r.ease, r.ivl, r.type, r.time]),
    );
  });

  it('não traz de volta a resposta repetida no AnkiDroid', () => {
    const sent = anAnkiReview({ id: 1_000_000, sentAt: 9_000_000 });
    const echo = anAnkiReview({ id: 9_000_800 });
    const other = anAnkiReview({ id: 9_000_900, ease: 1 });
    expect(unknownReviews([sent, echo, other], [sent])).toEqual([other]);
  });
});
