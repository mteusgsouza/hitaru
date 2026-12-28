import { BundledDictionary } from '@hitaru/core';
import { describe, expect, it } from 'vitest';
import { jmdictWords } from './jmdictWords';

const dictionary = new BundledDictionary(() => [], [], jmdictWords);
const found = async (text: string) => (await dictionary.search(text)).map((e) => e.expression);

describe('jmdictWords', () => {
  it('traz palavra, leitura, significado e outras grafias', async () => {
    const words = await jmdictWords.load();
    expect(words.length).toBeGreaterThan(20_000);
    expect(words.find((w) => w.expression === '旅行')).toEqual({
      expression: '旅行', reading: 'りょこう', meaning: 'viagem, viajar', forms: [], common: true,
    });
    // Em kana, a leitura é a própria palavra.
    expect(words.find((w) => w.expression === 'ビール')).toMatchObject({ reading: 'ビール', meaning: 'cerveja' });
  });

  it('acha em português palavras que não estão nos decks', async () => {
    expect((await found('foguete'))[0]).toBe('ロケット');
    expect(await found('divórcio')).toContain('離婚');
    expect(await found('hipoteca')).toContain('抵当');
    expect(await found('chantagem')).toContain('恐喝');
  });
});
