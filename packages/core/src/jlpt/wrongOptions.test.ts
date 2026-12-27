import { describe, expect, it } from 'vitest';
import { alike, wrongOptions, type Choice } from './wrongOptions';

const choices = (rows: Record<string, string>): Choice[] => Object.entries(rows).map(([source, option]) => ({ source, option }));
const random = () => 0.4;

describe('alternativas erradas', () => {
  it('deixa de fora as que também estariam certas', () => {
    const pool = choices({
      暑い: 'quente (clima)', 暖かい: 'quente, ameno (clima)', 熱い: 'quente (ao toque)',
      寒い: 'frio (clima)', 高い: 'alto; caro', 新しい: 'novo',
    });
    expect(wrongOptions(pool, pool[0]!, random).sort()).toEqual(['alto; caro', 'frio (clima)', 'novo']);
  });

  it('na audição, palavras de mesmo som não ficam juntas', () => {
    const heard = [['橋', 'ponte', 'はし'], ['箸', 'hashi', 'はし'], ['犬', 'cão', 'いぬ'], ['猫', 'gato', 'ねこ'], ['鳥', 'pássaro', 'とり']];
    const pool = heard.map(([source, option, sound]): Choice => ({ source: source!, option: option!, sound }));
    expect(wrongOptions(pool, pool[0]!, random).sort()).toEqual(['cão', 'gato', 'pássaro']);
  });

  it('prefere palavras do mesmo tipo, para a certa não se destacar', () => {
    const pool = choices({ 食べる: 'comer', アフリカ: 'África', 高い: 'alto', 飲む: 'beber', 森: 'floresta', 走る: 'correr', 書く: 'escrever' });
    expect(wrongOptions(pool, pool[0]!, random).sort()).toEqual(['beber', 'correr', 'escrever']);
  });

  it('nas leituras, o que está escrito em kana vale para todas', () => {
    const pool = choices({
      お母さん: 'おかあさん', お父さん: 'おとうさん', お兄さん: 'おにいさん', お姉さん: 'おねえさん', 天気: 'てんき', 図書館: 'としょかん', カレンダー: 'カレンダー',
    });
    expect(wrongOptions(pool, pool[0]!, random, true).sort()).toEqual(['おとうさん', 'おにいさん', 'おねえさん']);
  });

  it('a mesma palavra com outra leitura não é uma alternativa errada', () => {
    const pool: Choice[] = [['家', 'いえ'], ['家', 'うち'], ['空', 'そら'], ['犬', 'いぬ'], ['猫', 'ねこ']].map(([source, option]) => ({ source: source!, option: option! }));
    expect(wrongOptions(pool, pool[0]!, random, true)).not.toContain('うち');
  });

  it('reconhece a mesma frase com outro final', () => {
    expect(alike('早く寝たほうがいいです。', '早く寝たほうがいいですよ。')).toBe(true);
    expect(alike('薬を飲んだのに治らない。', '薬を飲んだのに治りません。')).toBe(true);
    expect(alike('朝パンを食べます。', '夜パンを食べます。')).toBe(false);
    expect([alike('食べる', '食べ物'), alike('猫', '猫')]).toEqual([false, true]);
  });
});
