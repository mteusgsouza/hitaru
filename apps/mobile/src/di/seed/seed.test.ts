import { BLANK, BundledDictionary, gapOf, relationOf, sentenceOf, StartMockExam } from '@hitaru/core';
import { FakeCatalog, FakeVoice } from '@hitaru/core/testing';
import { bundledHandwriting } from '@hitaru/handwriting';
import { words as jmdict } from '@hitaru/jmdict/data';
import { spread } from './buildDeck';
import { dictionaryWords, seedCatalog } from './catalog';

const catalog = seedCatalog();
const deck = (id: string) => catalog.find((p) => p.deck.id === id)!;

describe('decks oficiais', () => {
  it('kana, kanji e vocabulário têm todos os traços', () => {
    const words = catalog.filter((p) => p.deck.category !== 'grammar').flatMap((p) => p.notes.map((n) => n.fields.expression));
    expect(words.filter((word) => !bundledHandwriting.canWrite(word))).toEqual([]);
  });

  it.each(catalog.map((p) => [p.deck.title, p] as const))('%s: textos completos, sem repetição', (_, { deck: { category }, notes }) => {
    const fields = notes.map((n) => n.fields);
    expect(new Set(fields.map((f) => `${f.expression}/${f.reading}`)).size).toBe(notes.length);
    for (const { expression, reading, meaning, extra } of fields) {
      expect([expression, reading, meaning].every((text) => text && text === text.trim())).toBe(true);
      if (category !== 'kana') expect(reading).toMatch(/^[ぁ-ゖァ-ヶー・ ]+$/);
      expect(!extra.example).toBe(!extra.translation);
    }
  });

  it('os itens que já existiam continuam na mesma posição', () => {
    const at = (id: string, i: number) => deck(id).notes.find((n) => n.id === `${id}-${i}`)?.fields.expression;
    expect([at('official-core-2k', 0), at('official-core-2k', 19)]).toEqual(['食べる', '楽しい']);
    expect([at('official-kanji-n5', 0), at('official-kanji-n5', 19)]).toEqual(['日', '本']);
    expect([at('official-grammar-n4', 0), at('official-grammar-n4', 9)]).toEqual(['〜てもいい', '〜かもしれない']);
  });

  it('cada deck tem id e título só seus', () => {
    expect(new Set(catalog.map((p) => p.deck.id)).size).toBe(catalog.length);
    expect(new Set(catalog.map((p) => p.deck.title)).size).toBe(catalog.length);
  });

  it('nos temas e nas palavras com frases, todo item vem numa frase', () => {
    const themes = catalog.filter((p) => p.deck.tags.includes('tema'));
    expect(themes).toHaveLength(18);
    const words = catalog.filter((p) => p.deck.category === 'vocabulary' && p.deck.tags.includes('frases'));
    expect([...themes, ...words].flatMap((p) => p.notes).filter((n) => !n.fields.extra.example)).toEqual([]);
  });

  it('listas em ordem alfabética são apresentadas espalhadas, depois das primeiras palavras', () => {
    const words = (id: string) => deck(id).notes.map((n) => n.fields.expression);
    const n5 = words('official-core-2k');
    expect(n5.slice(0, 20).at(-1)).toBe('楽しい');
    expect(Math.abs(n5.indexOf('青') - n5.indexOf('青い'))).toBeGreaterThan(10);
    expect(Math.abs(words('official-vocabulary-n4').indexOf('集まる') - words('official-vocabulary-n4').indexOf('集める'))).toBeGreaterThan(10);
    const numbers = Array.from({ length: 100 }, (_, i) => i);
    expect(spread(numbers, 5).slice(0, 8)).toEqual([0, 1, 2, 3, 4, 5, 28, 51]);
    expect([...spread(numbers, 5)].sort((a, b) => a - b)).toEqual(numbers);
  });

  it('os kana misturados não trazem dois seguidos do silabário', () => {
    const order = deck('official-kana').notes.map((n) => n.fields.expression);
    for (const id of ['official-hiragana-mixed', 'official-katakana-mixed']) {
      const at = deck(id).notes.map((n) => order.indexOf(n.fields.expression));
      expect(at).toHaveLength(46);
      expect(at.filter((n, i) => Math.abs(n - at[i - 1]!) === 1)).toEqual([]);
    }
  });

  it('as peças de cada frase formam a própria frase, em qualquer ordem aceita', () => {
    const building = catalog.filter((p) => p.templates.includes('building'));
    expect(building).toHaveLength(4);
    for (const { fields } of building.flatMap((p) => p.notes)) {
      const { segments, accepted } = sentenceOf(fields)!;
      expect(fields.expression.replace('。', '')).toBe(segments.join(''));
      for (const answer of accepted) expect([...answer].sort()).toEqual([...segments].sort());
    }
  });

  it('cada palavra a relacionar tem três erradas, e nenhuma alternativa se repete', () => {
    const relating = catalog.filter((p) => p.templates.includes('relating'));
    expect(relating).toHaveLength(5);
    for (const { fields } of relating.flatMap((p) => p.notes)) {
      const { right, wrong, prompt } = relationOf(fields)!;
      const words = [...right, ...wrong].map((w) => w.expression);
      expect(wrong).toHaveLength(3);
      expect(new Set([...words, fields.expression]).size).toBe(words.length + 1);
      for (const word of [...right, ...wrong]) expect(word.reading && word.meaning).toBeTruthy();
      // A frase com a lacuna e a resposta certa formam a expressão da nota.
      if (prompt) expect(prompt.replace('＿＿', right[0]!.expression)).toBe(fields.expression);
    }
  });

  it('sinônimo de uma palavra não aparece como o contrário dela', () => {
    const pairs = (id: string) =>
      deck(id).notes.flatMap(({ fields }) => relationOf(fields)!.right.map((w) => [fields.expression, w.expression].sort().join('/')));
    const antonyms = new Set([...pairs('official-antonyms-n5'), ...pairs('official-antonyms-n4')]);
    expect([...pairs('official-synonyms-n5'), ...pairs('official-synonyms-n4')].filter((pair) => antonyms.has(pair))).toEqual([]);
  });

  it('o dicionário do app acha as palavras dos decks, com sinônimos e opostos', async () => {
    const dictionary = new BundledDictionary(() => catalog, dictionaryWords);
    const first = async (text: string) => (await dictionary.search(text))[0];
    expect(await first('comer')).toMatchObject({ expression: '食べる', level: 'N5' });
    expect(await first('taberu')).toMatchObject({ expression: '食べる' });
    expect(await first('簡単')).toMatchObject({ synonyms: ['易しい'], antonyms: expect.arrayContaining(['難しい', '複雑']) });
    expect(await first('viajar')).toMatchObject({ expression: '旅行する' });
    expect(await first('cerveja')).toMatchObject({ expression: 'ビール' });
    expect(await first('desligar')).toMatchObject({ expression: '消す', meaning: 'apagar, desligar' });
    expect(await first('comprei')).toMatchObject({ expression: '買う' });
    expect(await first('viagens')).toMatchObject({ expression: '旅行' });
    expect((await dictionary.similar('viajante')).map((e) => e.expression)).toContain('旅行する');
    expect(await dictionary.lookup('友達')).toEqual({ reading: 'ともだち', meaning: 'amigo' });
  });

  it('com o JMdict, o que já se achava continua em primeiro', async () => {
    const dictionary = new BundledDictionary(() => catalog, dictionaryWords, { load: async () => jmdict });
    const first = async (text: string) => (await dictionary.search(text))[0]?.expression;
    const known = {
      viajar: '旅行する', comprei: '買う', fui: '行く', pães: 'パン', animais: '動物', cerveja: 'ビール', taberu: '食べる', 食べる: '食べる',
    };
    for (const [text, expression] of Object.entries(known)) expect([text, await first(text)]).toEqual([text, expression]);
    expect(await dictionary.lookup('友達')).toEqual({ reading: 'ともだち', meaning: 'amigo' });
    expect(await dictionary.lookup('離婚')).toEqual({ reading: 'りこん', meaning: expect.stringContaining('divórcio') });
  });

  it('as palavras extras do dicionário estão completas e acrescentam algo aos decks', async () => {
    expect(new Set(dictionaryWords.map((w) => `${w.expression}/${w.reading}`)).size).toBe(dictionaryWords.length);
    const decks = new BundledDictionary(() => catalog);
    for (const { expression, reading, meaning } of dictionaryWords) {
      expect(reading).toMatch(/^[ぁ-ゖァ-ヶー]+$/);
      expect(meaning && meaning === meaning.trim()).toBeTruthy();
      const known = (await decks.search(expression)).find((e) => e.expression === expression && e.reading === reading);
      expect(known?.meaning).not.toBe(meaning);
    }
  });

  it('cada padrão de gramática tem uma lacuna que a resposta certa completa', () => {
    const notes = ['official-grammar-n5', 'official-grammar-n4'].flatMap((id) => deck(id).notes);
    expect(notes).toHaveLength(64);
    for (const { fields } of notes) {
      const { prompt, right, wrong } = gapOf(fields)!;
      expect(prompt.replace(BLANK, right)).toBe(fields.extra.example);
      expect(new Set([right, ...wrong]).size).toBe(4);
    }
  });

  it.each(['N5', 'N4'] as const)('o simulado %s tem as quatro seções', async (level) => {
    const exam = await new StartMockExam({ catalog: new FakeCatalog(catalog), voice: new FakeVoice() }).execute(level);
    expect(new Set(exam.questions.map((q) => q.section)).size).toBe(4);
    expect(exam.questions).toHaveLength(30);
    expect(exam.questions.filter((q) => q.kind === 'synonym-of')).toHaveLength(3);
    expect(exam.questions.filter((q) => q.section === 'grammar').every((q) => q.kind === 'fill-blank' && q.support)).toBe(true);
  });
});
