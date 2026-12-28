import { beforeEach, describe, expect, it } from 'vitest';
import type { DeckPackage } from '../catalog/CatalogGateway';
import type { DeckId } from '../shared/ids';
import { anOfficialDeck, aNote } from '../testing/fixtures';
import { BundledDictionary } from './BundledDictionary';
import type { KnownWord, WordSource } from './Dictionary';
import { LineIndex } from './LineIndex';
import { joinMeanings } from './searchKeys';

const id = 'n5' as DeckId;
const deckWords = [['友達', 'ともだち', 'amigo'], ['行く', 'いく', 'ir'], ['速い', 'はやい', 'rápido'], ['食べる', 'たべる', 'comer']] as const;
const packages: DeckPackage[] = [{
  deck: anOfficialDeck({ id, category: 'vocabulary', tags: ['jlpt', 'n5'] }),
  notes: deckWords.map(([expression, reading, meaning], i) => ({ ...aNote(id, i), fields: { expression, reading, meaning, extra: {} } })),
  templates: ['recognition'],
}];

const word = (expression: string, reading: string, meaning: string, ...forms: string[]): KnownWord => ({
  expression, reading, meaning, forms, common: true,
});
const more = [
  word('友達', 'ともだち', 'amigo, colega; companhia'),
  word('早い', 'はやい', 'cedo; rápido, ligeiro', '速い'),
  word('橋', 'はし', 'ponte'), word('箸', 'はし', 'hashi, pauzinhos'),
  word('切る', 'きる', 'cortar; desligar'), word('切断', 'せつだん', 'corte, cortar'), word('消す', 'けす', 'apagar, desligar'),
  word('不意', 'ふい', 'repentino'), word('運ぶ', 'はこぶ', 'carregar; ir'),
  word('あなた', 'あなた', 'você', '貴方'), word('今', 'いま', 'agora'), word('磁石', 'じしゃく', 'ímã'),
];

/** Conta quantas vezes o arquivo foi lido, e pode falhar como o site sem internet. */
class FakeSource implements WordSource {
  loads = 0;
  offline = false;
  load = async () => {
    this.loads++;
    if (this.offline) throw new Error('sem conexão');
    return more;
  };
}

describe('palavras de um arquivo à parte', () => {
  let source: FakeSource;
  let dictionary: BundledDictionary;
  const found = async (text: string) => (await dictionary.search(text)).map((e) => e.expression);
  beforeEach(() => {
    source = new FakeSource();
    dictionary = new BundledDictionary(() => packages, [], source);
  });

  it('só são lidas na primeira busca, uma vez', async () => {
    expect(await found(' ')).toEqual([]);
    expect(source.loads).toBe(0);
    await Promise.all([found('ponte'), found('você')]);
    expect(await found('ponte')).toEqual(['橋']);
    expect(source.loads).toBe(1);
  });

  it('sem o arquivo ficam as palavras do app, e a próxima busca tenta de novo', async () => {
    source.offline = true;
    expect([await found('amigo'), await found('ponte'), await dictionary.lookup('橋')]).toEqual([['友達'], [], null]);
    source.offline = false;
    expect(await found('ponte')).toEqual(['橋']);
  });

  it('completam as do app, que continuam explicando primeiro', async () => {
    expect((await dictionary.search('colega'))[0]).toMatchObject({
      expression: '友達', meaning: 'amigo, colega; companhia', level: 'N5', common: true,
    });
    // A mesma palavra, com outra grafia principal, não aparece duas vezes.
    expect(await dictionary.search('はやい')).toMatchObject([{ expression: '速い', meaning: 'rápido, ligeiro; cedo', forms: ['早い'] }]);
  });

  it('acha por outra grafia', async () => {
    expect(await found('貴方')).toEqual(['あなた']);
    expect(await dictionary.lookup('貴方')).toEqual({ reading: 'あなた', meaning: 'você' });
  });

  it('preenche um card: primeiro o app, depois o arquivo, sem adivinhar entre palavras de mesmo som', async () => {
    expect(await dictionary.lookup('友達')).toEqual({ reading: 'ともだち', meaning: 'amigo' });
    expect(source.loads).toBe(0);
    expect(await dictionary.lookup('橋')).toEqual({ reading: 'はし', meaning: 'ponte' });
    expect(await dictionary.lookup('きる')).toEqual({ reading: 'きる', meaning: 'cortar; desligar' });
    expect(await dictionary.lookup('はし')).toBeNull();
  });

  it('o sentido principal vem antes dos outros, e a primeira palavra dele antes dos sinônimos', async () => {
    expect(await found('desligar')).toEqual(['消す', '切る']);
    expect(await found('cortar')).toEqual(['切る', '切断']);
  });

  it('com acento do português, o texto não é lido como japonês', async () => {
    expect(await found('ímã')).toEqual(['磁石']);
    expect(await found('ima')).toEqual(['今', '磁石']);
  });

  it('verbo irregular não perde para uma palavra japonesa que soa igual', async () => {
    expect(await found('fui')).toEqual(['行く', '不意', '運ぶ']);
  });
});

describe('joinMeanings', () => {
  it('põe cada sinônimo no seu sentido', () => {
    expect(joinMeanings('amigo', 'amigo, colega; fã')).toBe('amigo, colega; fã');
    expect(joinMeanings('quente (clima, água)', 'quente; ameno (clima)')).toBe('quente (clima, água); ameno (clima)');
    expect(joinMeanings('escola', 'escola')).toBe('escola');
    expect(joinMeanings('lento; tarde', 'tarde, atrasado')).toBe('lento; tarde, atrasado');
  });
});

describe('LineIndex', () => {
  it('dá as linhas que têm o trecho, uma vez cada', () => {
    const index = new LineIndex(['Casa, casa', '', 'sol', 'a casa'], (text) => text.toLowerCase());
    expect(index.linesWith('casa')).toEqual([0, 3]);
    expect(index.linesWith('sol')).toEqual([2]);
    expect(index.linesWith('lua')).toEqual([]);
    expect(new LineIndex([], (text) => text).linesWith('a')).toEqual([]);
  });
});
