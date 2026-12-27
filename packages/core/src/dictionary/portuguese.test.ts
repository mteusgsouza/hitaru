import { describe, expect, it } from 'vitest';
import { baseFormsOf } from './portuguese';

describe('baseFormsOf', () => {
  it.each([
    ['comprei', 'comprar'], ['Comprávamos', 'comprar'], ['comeu', 'comer'], ['bebendo', 'beber'], ['abriram', 'abrir'],
    ['fiquei', 'ficar'], ['paguei', 'pagar'], ['comecei', 'comecar'], ['dirijo', 'dirigir'],
    ['fui', 'ir'], ['fizeram', 'fazer'], ['durmo', 'dormir'], ['leu', 'ler'],
  ])('verbo: %s → %s', (text, base) => expect(baseFormsOf(text)).toContain(base));

  it.each([
    ['cervejas', 'cerveja'], ['viagens', 'viagem'], ['leões', 'leao'], ['flores', 'flor'], ['animais', 'animal'], ['azuis', 'azul'], ['fáceis', 'facil'], ['pães', 'pao'], ['pés', 'pe'],
    ['cansada', 'cansado'], ['cantoras', 'cantor'], ['cachorrinho', 'cachorro'], ['cafezinho', 'cafe'],
  ])('nome: %s → %s', (text, base) => expect(baseFormsOf(text)).toContain(base));

  it('não inventa palavras de duas letras', () => {
    expect(baseFormsOf('pães')).not.toContain('pa');
  });

  it('não mexe em japonês, frases nem palavras curtas demais', () => {
    expect(['食べる', 'たべる', 'ter fome', 'os', ''].map(baseFormsOf)).toEqual([[], [], [], [], []]);
  });
});
