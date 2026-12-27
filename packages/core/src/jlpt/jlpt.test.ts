import { beforeEach, describe, expect, it } from 'vitest';
import type { Note } from '../cards/Note';
import type { DeckPackage } from '../catalog/CatalogGateway';
import { anOfficialDeck, aNote } from '../testing/fixtures';
import { BLANK, GAP_FIELDS } from '../exercises/grammarGap';
import { RELATION_FIELDS, wordsToText } from '../exercises/relatedWords';
import { makeTestContext, type TestContext } from '../testing/context';
import type { DeckId } from '../shared/ids';
import { AddCatalogDeck } from '../usecases/AddCatalogDeck';
import { AddStudyMode } from '../usecases/AddStudyMode';
import { EstimateJlptReadiness } from '../usecases/EstimateJlptReadiness';
import { GetDeckDetail } from '../usecases/GetDeckDetail';
import { GetDeckOverviews } from '../usecases/GetDeckOverviews';
import { GetJlptDashboard } from '../usecases/GetJlptDashboard';
import { StartMockExam } from '../usecases/StartMockExam';
import { SubmitMockExam } from '../usecases/SubmitMockExam';
import { examScore, gradeExam } from './MockExam';
import { sectionReadiness, weakestSection } from './sections';
import { estimateSkill } from '../profile/SkillEstimate';

const kanjiId = 'kanji' as DeckId;
const phrasesId = 'frases' as DeckId;

const kanji: DeckPackage = {
  deck: anOfficialDeck({ id: kanjiId }),
  notes: [...'日月火水木金'].map((char, i): Note => ({
    ...aNote(kanjiId, i, char),
    fields: { expression: char, reading: `よみ${i}`, meaning: `sentido ${i}`, extra: {} },
  })),
  templates: ['recognition'],
};

const phrases: DeckPackage = {
  deck: anOfficialDeck({ id: phrasesId, category: 'grammar', title: 'Frases' }),
  notes: ['朝', '昼', '夜', '今', '昔', '春', '夏', '秋'].map((word, i): Note => ({
    ...aNote(phrasesId, 100 + i),
    fields: {
      expression: `${word}パンを食べます。`,
      reading: 'よみ',
      meaning: `frase ${i}`,
      extra: { segments: `${word}|パン|を|食べます` },
    },
  })),
  templates: ['recognition', 'building'],
};

let ctx: TestContext;
beforeEach(() => void (ctx = makeTestContext([kanji, phrases])));

const overviews = () => new GetDeckOverviews(ctx);
const dashboard = () =>
  new GetJlptDashboard({ ...ctx, estimate: new EstimateJlptReadiness(ctx), overviews: overviews() });
const start = () => new StartMockExam({ catalog: ctx.catalog, voice: ctx.voice, random: () => 0.4 }).execute('N5');

describe('prontidão por seção', () => {
  it('junta vocabulário e kanji e acha o ponto fraco', () => {
    const skills = [estimateSkill('vocabulary', 800), estimateSkill('kanji', 0), estimateSkill('reading', 5)];
    const sections = sectionReadiness('N5', skills);
    expect(sections.map((s) => s.readiness)).toEqual([0.5, 0, 0.25, 0]);
    expect(weakestSection(sections)).toBe('grammar');
    expect(weakestSection(sectionReadiness('N5', []))).toBeNull();
  });
});

describe('simulado', () => {
  it('monta questões de quatro alternativas distintas com a certa entre elas', async () => {
    const { questions, durationMs } = await start();
    expect(new Set(questions.map((q) => q.section))).toEqual(new Set(['language', 'grammar', 'reading']));
    for (const q of questions) {
      expect(new Set(q.options).size).toBe(4);
      expect(q.options[q.answer]).toBeTruthy();
    }
    const blank = questions.find((q) => q.kind === 'fill-blank')!;
    expect(blank.prompt).toContain(BLANK);
    expect(blank.options[blank.answer]).toBe('を');
    expect(durationMs).toBeGreaterThan(0);
  });

  it('não usa a mesma frase em gramática e leitura', async () => {
    const { questions } = await start();
    const grammar = questions.filter((q) => q.kind === 'fill-blank').map((q) => q.prompt.replace(BLANK, 'を'));
    const reading = questions.filter((q) => q.section === 'reading').map((q) => q.prompt);
    expect(grammar.filter((g) => reading.includes(g))).toEqual([]);
  });

  it('pergunta um padrão de gramática na lacuna da frase dele, nunca solto', async () => {
    const pattern = (i: number, extra: Record<string, string>): Note => ({
      ...aNote(phrasesId, 300 + i), fields: { expression: `〜padrão ${i}`, reading: 'よみ', meaning: `sentido ${i}`, extra },
    });
    const example = { example: '日本に来たばかりです。', translation: 'Acabei de chegar ao Japão.' };
    const gap = { [GAP_FIELDS.prompt]: `日本に来た${BLANK}です。`, [GAP_FIELDS.options]: 'ばかり/はず/ため/まま' };
    ctx = makeTestContext([{ ...phrases, notes: [pattern(0, { ...example, ...gap }), pattern(1, example), pattern(2, gap)] }]);
    const { questions } = await start();
    expect(questions).toHaveLength(1);
    expect(questions[0]).toMatchObject({ kind: 'fill-blank', prompt: '日本に来た＿＿です。', support: 'Acabei de chegar ao Japão.' });
    expect(questions[0]!.options[questions[0]!.answer]).toBe('ばかり');
    expect([...questions[0]!.options].sort()).toEqual(['ばかり', 'はず', 'ため', 'まま'].sort());
  });

  it('corrige por seção, com questão sem resposta contando como erro', async () => {
    const exam = await start();
    const answers = exam.questions.map((q) => (q.section === 'language' ? q.answer : null));
    const { scores } = await new SubmitMockExam(ctx).execute(exam, answers, 0);
    expect(scores[0]).toMatchObject({ section: 'language', correct: scores[0]!.total });
    expect(scores.slice(1).every((s) => s.correct === 0)).toBe(true);
    expect(examScore(scores)).toBeCloseTo(scores[0]!.total / exam.questions.length);
    expect(examScore(gradeExam([], []))).toBe(0);
    expect(await ctx.exams.findByLevel('N5')).toHaveLength(1);
  });

  it('grava o tempo gasto, no máximo o da prova', async () => {
    const exam = await start();
    const submit = async (spent: number) => (await new SubmitMockExam(ctx).execute(exam, [], spent)).durationMs;
    expect(await submit(61_000.4)).toBe(61_000);
    expect(await submit(exam.durationMs + 5_000)).toBe(exam.durationMs);
    expect(await submit(-1)).toBe(0);
  });

  it('sem voz em japonês não há audição; com ela, o texto ouvido não repete outra questão', async () => {
    const few = { ...phrases, notes: phrases.notes.slice(0, 5) };
    const more = { ...phrases, deck: { ...phrases.deck, id: 'mais' as DeckId }, notes: phrases.notes.map((n, i) => ({ ...n, fields: { ...n.fields, expression: `犬${i}がいます。`, meaning: `cão ${i}`, extra: {} } })) };
    ctx = makeTestContext([few, more]);
    const heard = (await start()).questions.filter((q) => q.section === 'listening');
    expect(heard.length).toBeGreaterThan(0);
    expect(heard.every((q) => q.kind === 'heard-meaning' && q.options.length === 4)).toBe(true);
    ctx.voice.available = false;
    expect((await start()).questions.some((q) => q.section === 'listening')).toBe(false);
  });

  it('os sinônimos têm lugar garantido, no fim da seção de vocabulário', async () => {
    const words = (names: string) => wordsToText([...names].map((expression) => ({ expression, reading: 'よ', meaning: 'm' })));
    const synonyms: DeckPackage = {
      deck: anOfficialDeck({ id: 'sin' as DeckId, category: 'vocabulary' }),
      notes: [...'甲乙丙丁戊'].map((expression, i): Note => ({
        ...aNote('sin' as DeckId, 200 + i),
        fields: {
          expression, reading: `かな${i}`, meaning: `palavra ${i}`,
          extra: { [RELATION_FIELDS.relation]: 'synonym', [RELATION_FIELDS.right]: words('東西'), [RELATION_FIELDS.wrong]: words('南北上下') },
        },
      })),
      templates: ['relating'],
    };
    ctx = makeTestContext([kanji, synonyms]);
    const language = (await start()).questions.filter((q) => q.section === 'language');
    expect(language.map((q) => q.kind === 'synonym-of').indexOf(true)).toBe(language.length - 3);
    for (const q of language.slice(-3)) {
      expect(q.options.filter((o) => '東西'.includes(o))).toEqual([q.options[q.answer]]);
      expect(new Set(q.options).size).toBe(4);
    }
    expect(new Set(language.map((q) => q.prompt)).size).toBe(language.length);
  });

  it('avisa quando o nível não tem questões', async () => {
    await expect(new StartMockExam(ctx).execute('N1')).rejects.toThrow('N1');
  });
});

describe('GetJlptDashboard', () => {
  it('sem objetivo mira o próximo nível; o plano junta cards e imersão', async () => {
    await new AddCatalogDeck(ctx).execute(kanjiId);
    const view = await dashboard().execute();
    expect(view).toMatchObject({ level: 'N5', exam: null, lastExam: null, examAvailable: true });
    expect(view.plan.map((s) => s.kind).sort()).toEqual(['immersion', 'study']);
    expect(view.plan.find((s) => s.kind === 'study')).toMatchObject({ cards: 6, minutes: 3 });
    expect(view.planMinutes).toBe(18);
  });

  it('conta os dias até a prova do objetivo e guarda o último simulado', async () => {
    await ctx.goals.replaceAll([{ kind: 'jlpt', level: 'N5', targetDate: new Date(2026, 11, 30) }]);
    await new SubmitMockExam(ctx).execute(await start(), [], 0);
    expect(await dashboard().execute()).toMatchObject({ exam: { daysLeft: 10 }, lastExam: { level: 'N5' } });
    expect(await dashboard().execute('N1')).toMatchObject({ level: 'N1', exam: null, lastExam: null, examAvailable: false });
  });
});

describe('AddStudyMode', () => {
  const detail = () => new GetDeckDetail({ ...ctx, overviews: overviews() }).execute(kanjiId);

  it('acrescenta o modo uma vez só, sem mexer nos outros cards', async () => {
    await new AddCatalogDeck(ctx).execute(kanjiId);
    expect(await detail()).toMatchObject({ templates: ['recognition'], available: ['recognition', 'recall', 'writing', 'speaking', 'listening'] });
    const before = await ctx.cards.findByDeck(kanjiId);
    await new AddStudyMode(ctx).execute(kanjiId, 'writing');
    await new AddStudyMode(ctx).execute(kanjiId, 'writing');
    const after = await ctx.cards.findByDeck(kanjiId);
    expect(after).toHaveLength(12);
    expect(after.slice(0, 6)).toEqual(before);
  });

  it('recusa um modo sem conteúdo', async () => {
    await new AddCatalogDeck(ctx).execute(kanjiId);
    await expect(new AddStudyMode(ctx).execute(kanjiId, 'building')).rejects.toThrow('modo');
  });
});
