import { describe, expect, it, vi } from 'vitest';
import { JishoDictionary } from './JishoDictionary';
import { toEntry } from './toEntry';

/** Respostas no formato visto em 27/12/2026, com textos escritos para o teste. */
const fast = {
  slug: '早い', is_common: true, tags: ['wanikani4'], jlpt: ['jlpt-n4', 'jlpt-n5'],
  japanese: [{ word: '早い', reading: 'はやい' }, { word: '速い', reading: 'はやい' }],
  senses: [
    { english_definitions: ['fast', 'quick'], parts_of_speech: ['I-adjective (keiyoushi)'], tags: [], info: ['esp. 速い'], antonyms: ['遅い・おそい・1'] },
    { english_definitions: ['Hayai'], parts_of_speech: ['Wikipedia definition'], tags: [], info: [] },
  ],
};
const pretty = {
  japanese: [{ word: '綺麗', reading: 'きれい' }],
  senses: [{ english_definitions: ['pretty'], parts_of_speech: ['Na-adjective (keiyodoshi)'], tags: ['Usually written using kana alone'] }],
};

const respond = (body: unknown, status = 200) => vi.fn(async () => new Response(JSON.stringify(body), { status }));

describe('toEntry', () => {
  it('traduz a resposta para o formato do app, sem a definição da Wikipédia', () => {
    expect(toEntry(fast)).toEqual({
      expression: '早い', reading: 'はやい', meaning: '', example: null, level: 'N5', common: true, forms: ['速い'],
      senses: [{ definitions: ['fast', 'quick'], parts: ['I-adjective (keiyoushi)'], notes: ['esp. 速い'] }],
      synonyms: [], antonyms: ['遅い'],
    });
  });

  it('palavra que se escreve só em kana aparece em kana', () => {
    expect(toEntry(pretty)).toMatchObject({ expression: 'きれい', reading: 'きれい', forms: ['綺麗'], common: false, level: null });
    expect(toEntry(pretty)!.senses[0]!.notes).toEqual([]);
  });

  it('ignora o que veio incompleto', () => {
    expect(toEntry({})).toBeNull();
    expect(toEntry({ japanese: [{ reading: 'あ' }], senses: [] })).toBeNull();
    expect(toEntry({ japanese: [{ word: 'CD' }], senses: [{ english_definitions: ['CD'] }] })).toMatchObject({ expression: 'CD', reading: 'CD' });
  });
});

describe('JishoDictionary', () => {
  it('busca uma vez só cada palavra', async () => {
    const fetch = respond({ meta: { status: 200 }, data: [fast, {}, pretty] });
    const jisho = new JishoDictionary({ url: '/api/jisho', fetch });
    expect((await jisho.search('早い')).map((e) => e.expression)).toEqual(['早い', 'きれい']);
    await jisho.search('早い');
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith('/api/jisho?keyword=%E6%97%A9%E3%81%84', expect.anything());
  });

  it('erro do servidor ou resposta estranha falham, e a busca pode ser repetida', async () => {
    const down = respond({}, 503);
    const jisho = new JishoDictionary({ fetch: down });
    await expect(jisho.search('a')).rejects.toThrow('503');
    await expect(jisho.search('a')).rejects.toThrow('503');
    expect(down).toHaveBeenCalledTimes(2);
    await expect(new JishoDictionary({ fetch: respond({ data: 'x' }) }).search('a')).rejects.toThrow('formato');
  });

  it('desiste de um servidor que não responde', async () => {
    const stuck = vi.fn((_: unknown, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => init!.signal!.addEventListener('abort', () => reject(new Error('demorou')))));
    await expect(new JishoDictionary({ fetch: stuck as typeof fetch, timeoutMs: 5 }).search('a')).rejects.toThrow('demorou');
  });
});
