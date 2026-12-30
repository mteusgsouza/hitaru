import { describe, expect, it } from 'vitest';
import { wholeNumber } from './typed';

describe('wholeNumber', () => {
  it('lê inteiros, também os do teclado japonês, e vazio como zero', () => {
    expect(['24', ' 24 ', '２０', '', ' '].map(wholeNumber)).toEqual([24, 24, 20, 0, 0]);
  });

  it.each(['1e2', '30,5', '1.5', '-5', 'abc', '0x10'])('recusa "%s"', (text) => {
    expect(wholeNumber(text)).toBeNaN();
  });
});
