import { maskDay } from './dayInput';

/** Digita uma tecla por vez, como a pessoa faz. */
const typing = (keys: string) => [...keys].reduce((text, key) => maskDay(text + key, text), '');

describe('maskDay', () => {
  it.each([
    ['só os números', '04072027'],
    ['com as barras', '04/07/2027'],
    ['sem os zeros', '4/7/2027'],
    ['com pontos', '4.7.2027'],
    ['com letras no meio', '04a07b2027'],
    ['números demais', '040720279'],
    ['no teclado japonês', '０４０７２０２７'],
  ])('põe as barras: %s', (_, keys) => {
    expect(typing(keys)).toBe('04/07/2027');
  });

  it('formata um texto colado', () => {
    expect(maskDay('04072027', '')).toBe('04/07/2027');
    expect(maskDay('04-07-2027', '')).toBe('04/07/2027');
  });

  it('deixa apagar as barras e corrigir no meio', () => {
    expect(maskDay('04/07', '04/07/')).toBe('04/07');
    expect(maskDay('0/07/2027', '04/07/2027')).toBe('0/07/2027');
    expect(maskDay('05/07/2027', '0/07/2027')).toBe('05/07/2027');
  });
});
