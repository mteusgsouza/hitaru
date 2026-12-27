import { beforeEach, describe, expect, it } from 'vitest';
import type { DeckPackage } from '../catalog/CatalogGateway';
import type { DeckCategory } from '../decks/Deck';
import { RELATION_FIELDS, wordsToText } from '../exercises/relatedWords';
import type { DeckId } from '../shared/ids';
import { FakeOnlineDictionary } from '../testing/fakeImmersion';
import { anOfficialDeck, aNote } from '../testing/fixtures';
import { SearchDictionary } from '../usecases/SearchDictionary';
import { BundledDictionary } from './BundledDictionary';
import { newDictionaryEntry } from './Dictionary';
import { romajiToHiragana } from './romaji';

type Row = [string, string, string, Record<string, string>?];

function deck(id: string, category: DeckCategory, tags: string[], rows: Row[]): DeckPackage {
  const notes = rows.map(([expression, reading, meaning, extra = {}], i) => ({
    ...aNote(id as DeckId, i), fields: { expression, reading, meaning, extra },
  }));
  return { deck: anOfficialDeck({ id: id as DeckId, category, tags }), notes, templates: ['recognition'] };
}

const antonym = {
  [RELATION_FIELDS.relation]: 'antonym',
  [RELATION_FIELDS.right]: wordsToText([{ expression: '遅い', reading: 'おそい', meaning: 'lento; tarde' }]),
  [RELATION_FIELDS.wrong]: wordsToText(['赤い', '青い'].map((expression) => ({ expression, reading: 'い', meaning: 'cor' }))),
};

const packages = [
  deck('kanji', 'kanji', ['n5'], [['水', 'すい・みず', 'água'], ['火', 'か・ひ', 'fogo']]),
  deck('tema', 'vocabulary', ['tema'], [['食べる', 'たべる', 'comer', { example: 'もう食べた？', translation: 'Já comeu?' }]]),
  deck('n5', 'vocabulary', ['jlpt', 'n5'], [
    ['水', 'みず', 'água'], ['食べる', 'たべる', 'comer'], ['食べ物', 'たべもの', 'comida'], ['コーヒー', 'コーヒー', 'café'],
    ['その', 'その', 'esse'], ['速い', 'はやい', 'rápido', antonym], ['学校', 'がっこう', 'escola'],
  ]),
  deck('frases', 'grammar', ['n5'], [['水を飲みます。', 'みずをのみます', 'Bebo água.']]),
];

let dictionary: BundledDictionary;
const extras = [
  { expression: '旅行する', reading: 'りょこうする', meaning: 'viajar' },
  { expression: '旅行', reading: 'りょこう', meaning: 'viagem' },
  { expression: '速い', reading: 'はやい', meaning: 'rápido (movimento, ação); veloz' },
  { expression: '学校', reading: 'がっこう', meaning: 'escola' },
  { expression: '鳴く', reading: 'なく', meaning: 'miar (animais)' },
  { expression: '動物', reading: 'どうぶつ', meaning: 'animal' },
];
beforeEach(() => void (dictionary = new BundledDictionary(() => packages, extras)));
const found = async (text: string) => (await dictionary.search(text)).map((e) => e.expression);

describe('romaji', () => {
  it('vira hiragana', () => {
    const words = ['taberu', 'gakkou', 'shinbun', "kin'en", 'kyou', 'matcha', 'ōkii', 'ja', 'zasshi', 'onna', 'Konnichiwa'];
    expect(words.map(romajiToHiragana)).toEqual([
      'たべる', 'がっこう', 'しんぶん', 'きんえん', 'きょう', 'まっちゃ', 'おうきい', 'じゃ', 'ざっし', 'おんな', 'こんにちわ',
    ]);
    expect(['comer', 'água', 'livro', '', '水'].map(romajiToHiragana)).toEqual([null, null, null, null, null]);
  });
});

describe('BundledDictionary', () => {
  it('acha por japonês, leitura, romaji e português, com ou sem acento', async () => {
    for (const text of ['食べる', 'たべる', 'taberu', 'comer', 'COMER']) expect((await found(text))[0]).toBe('食べる');
    expect(await found('agua')).toEqual(['水']);
    expect(await found('こーひー')).toEqual(['コーヒー']);
    expect(await found('がっこう')).toEqual(['学校']);
    expect(await found('かっこう')).toEqual([]);
  });

  it('a palavra exata vem antes das que só começam igual', async () => {
    expect(await found('食べ')).toEqual(['食べる', '食べ物']);
    expect(await found('tabe')).toEqual(['食べる', '食べ物']);
    expect(await found('comida')).toEqual(['食べ物']);
    expect(await found('  ')).toEqual([]);
    expect(await found('c')).toEqual([]);
  });

  it('junta o que os decks sabem da mesma palavra, sem repetir o kanji solto', async () => {
    const [eat] = await dictionary.search('食べる');
    expect(eat).toMatchObject({ level: 'N5', example: { text: 'もう食べた？', translation: 'Já comeu?' } });
    expect((await dictionary.search('水')).map((e) => e.reading)).toEqual(['みず']);
    expect((await dictionary.search('ひ'))[0]).toMatchObject({ expression: '火', level: 'N5' });
  });

  it('os opostos valem nos dois sentidos', async () => {
    expect((await dictionary.search('速い'))[0]).toMatchObject({ antonyms: ['遅い'], synonyms: [] });
    expect((await dictionary.search('lento'))[0]).toMatchObject({ expression: '遅い', antonyms: ['速い'] });
  });

  it('conhece palavras fora dos decks e soma sentidos às que estão neles', async () => {
    expect(await found('viajar')).toEqual(['旅行する']);
    expect((await dictionary.search('veloz'))[0]).toMatchObject({ expression: '速い', meaning: 'rápido, veloz', level: 'N5' });
    expect((await dictionary.search('学校'))[0]).toMatchObject({ meaning: 'escola' });
  });

  it('entende verbo conjugado e plural', async () => {
    expect(await found('viajei')).toEqual(['旅行する']);
    expect(await found('viagens')).toEqual(['旅行']);
    expect(await found('comíamos')).toEqual(['食べる']);
    // Antes das que só começam igual, mas nunca no lugar da palavra exata.
    expect(await found('comi')).toEqual(['食べる', '食べ物']);
    expect(await found('comida')).toEqual(['食べ物']);
    expect(await found('comprei')).toEqual([]);
    // A observação entre parênteses conta menos que o sentido.
    expect(await found('animais')).toEqual(['動物', '鳴く']);
  });

  it('sugere a mesma família, e não qualquer palavra que comece parecido', async () => {
    const similar = async (text: string) => (await dictionary.similar(text)).map((e) => e.expression);
    expect(await similar('viajou')).toEqual(['旅行する', '旅行']);
    expect(await similar('comeu')).toEqual(['食べる']);
    expect(await similar('escolha')).toEqual(['学校']);
    expect(await similar('comprar')).toEqual([]);
    expect(await similar('水')).toEqual([]);
  });

  it('preenche um card só com a palavra exata', async () => {
    expect(await dictionary.lookup('食べる')).toEqual({ reading: 'たべる', meaning: 'comer' });
    expect(await dictionary.lookup('みず')).toEqual({ reading: 'みず', meaning: 'água' });
    expect(await dictionary.lookup('食べ')).toBeNull();
  });
});

describe('SearchDictionary', () => {
  const senses = [{ definitions: ['to eat'], parts: ['Ichidan verb'], notes: [] }];
  const online = new FakeOnlineDictionary();
  const search = (text: string) => new SearchDictionary({ dictionary, onlineDictionary: online }).execute(text);
  beforeEach(() => {
    online.offline = false;
    online.searches.length = 0;
    online.entries = [
      newDictionaryEntry({ expression: '食べ過ぎ', reading: 'たべすぎ', senses }),
      newDictionaryEntry({ expression: '食べる', reading: 'たべる', common: true, forms: ['喰べる'], senses, antonyms: ['飲む'] }),
    ];
  });

  it('completa as palavras do app e põe as outras depois', async () => {
    const { entries, complete } = await search('食べる');
    expect(complete).toBe(true);
    expect(entries.map((e) => e.expression)).toEqual(['食べる', '食べ過ぎ']);
    expect(entries[0]).toMatchObject({ meaning: 'comer', common: true, forms: ['喰べる'], senses, antonyms: ['飲む'], level: 'N5' });
  });

  it('busca em português com a palavra japonesa', async () => {
    await search('comer');
    await search('taberu');
    await search('com');
    await search('comi');
    expect(online.searches).toEqual(['食べる', 'taberu', 'com', '食べる']);
  });

  it('sem conexão ficam as palavras do app', async () => {
    online.offline = true;
    const { entries, complete } = await search('食べる');
    expect([entries.map((e) => e.expression), complete]).toEqual([['食べる'], false]);
    expect(await search('  ')).toEqual({ entries: [], complete: true, similar: [] });
  });

  it('o que vem da internet fica em português quando o app conhece a palavra', async () => {
    online.entries = [
      newDictionaryEntry({ expression: '旅行', reading: 'りょこう', senses }),
      newDictionaryEntry({ expression: '旅行者', reading: 'りょこうしゃ', senses }),
      newDictionaryEntry({ expression: 'みず', reading: 'みず', senses }),
    ];
    const { entries } = await search('viajar');
    expect(entries.map((e) => e.meaning)).toEqual(['viajar', 'viagem', '', '']);
  });

  it('só sugere palavras parecidas quando não acha nenhuma', async () => {
    expect((await search('viajar')).similar).toEqual([]);
    online.entries = [];
    const { entries, similar } = await search('viajante');
    expect([entries, similar.map((e) => e.expression)]).toEqual([[], ['旅行する']]);
  });
});
