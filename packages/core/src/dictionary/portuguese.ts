import { plainText } from '../shared/plainText';

/** Terminações dos verbos regulares, sem acento. */
const ENDINGS = {
  ar: `o as a amos am ei aste ou aram ava avas avamos avam arei aras ara aremos arao aria arias ariamos ariam
    e es emos em asse asses assemos assem ares armos arem ando ado ada ados adas`,
  er: `o es e emos em i este eu eram ia ias iamos iam erei eras era eremos erao eria erias eriamos eriam
    a as amos am esse esses essemos essem eres ermos erem endo ido ida idos idas`,
  ir: `o es e imos em i iste iu iram ia ias iamos iam irei iras ira iremos irao iria irias iriamos iriam
    a as amos am isse isses issemos issem ires irmos irem indo ido ida idos idas`,
};

/** Os irregulares mais usados: só as formas que as terminações não resolvem. */
const IRREGULAR: Record<string, string> = {
  ser: 'sou somos sao era eram eramos seja sejam sido',
  ir: 'vou vai vamos vao fui foi fomos foram ia iam iremos indo ido',
  ter: 'tenho tem temos tinha tinham tive teve tiveram tera tenha',
  estar: 'estou esta estao estive esteve estiveram esteja',
  fazer: 'faco faz fiz fez fizemos fizeram fara farei faria faca feito',
  ver: 'vejo ve veem vi viu vimos viram veja visto',
  dar: 'dou da dao dei deu demos deram',
  poder: 'posso pude pode puderam possa',
  querer: 'quero quer quis quiseram queira',
  saber: 'sei soube souberam saiba',
  dizer: 'digo diz disse disseram dira diga dito',
  trazer: 'trago traz trouxe trouxeram traga',
  vir: 'venho vem vim veio vieram vinha venha',
  por: 'ponho poe pos puseram punha ponha posto',
  dormir: 'durmo durma', sentir: 'sinto sinta', seguir: 'sigo siga', servir: 'sirvo sirva', mentir: 'minto minta',
  pedir: 'peco peca', ouvir: 'ouco ouca', perder: 'perco perca', ler: 'leio le leem li leu leram lia liam lendo lido leia', sair: 'saio sai sairam saia',
  cair: 'caio cai cairam caia', abrir: 'aberto', escrever: 'escrito', morrer: 'morto', subir: 'sobe', fugir: 'foge', sorrir: 'sorrio sorri',
};

/** Plural, feminino e diminutivo: a terminação e o que fica no lugar dela. */
const NOUN_ENDINGS: readonly (readonly [string, string])[] = [
  ['s', ''], ['oes', 'ao'], ['aes', 'ao'], ['ns', 'm'], ['es', ''], ['ais', 'al'], ['eis', 'el'], ['eis', 'il'],
  ['ois', 'ol'], ['uis', 'ul'], ['is', 'il'],
  ['a', 'o'], ['as', 'o'], ['ora', 'or'], ['oras', 'or'],
  ['zinho', ''], ['zinha', ''], ['inho', 'o'], ['inha', 'a'], ['inhos', 'o'], ['inhas', 'a'],
];

/** Palavras menores seriam coincidência ("pães" é pão, não pá), a não ser tirando só o "s": "pés" é pé. */
const minNoun = (ending: string) => (ending === 's' ? 2 : 3);
const MIN_STEM = 2;

const cut = (text: string, ending: string): string | null => (text.endsWith(ending) ? text.slice(0, -ending.length) : null);

/** A escrita muda para manter o som: fiquei → ficar, paguei → pagar, fujo → fugir. */
const stemFor = (stem: string, infinitive: string): string =>
  infinitive === 'ar' ? stem.replace(/qu$/, 'c').replace(/gu$/, 'g') : stem.replace(/j$/, 'g');

const regularVerbs = (text: string): string[] =>
  Object.entries(ENDINGS).flatMap(([infinitive, endings]) =>
    endings.split(/\s+/).flatMap((ending) => {
      const stem = cut(text, ending);
      return stem === null || stem.length < MIN_STEM ? [] : [stemFor(stem, infinitive) + infinitive];
    }));

/** "fui" → ir: não é palpite, vem de uma lista. */
export const irregularVerbsOf = (text: string): string[] => {
  const plain = plainText(text);
  return Object.entries(IRREGULAR).filter(([, forms]) => forms.split(' ').includes(plain)).map(([infinitive]) => infinitive);
};

const nouns = (text: string): string[] =>
  NOUN_ENDINGS.flatMap(([ending, base]) => {
    const stem = cut(text, ending);
    return stem === null || (stem + base).length < minNoun(ending) ? [] : [stem + base];
  });

/**
 * As formas de dicionário que o texto pode ser, sem acento: "comprei" → comprar, "viagens" → viagem. São palpites pela
 * terminação, e muitos não existem: só vale o que for mesmo o sentido de alguma palavra.
 */
export function baseFormsOf(text: string): string[] {
  const plain = plainText(text);
  if (!/^[a-z]+$/.test(plain)) return [];
  return [...new Set([...irregularVerbsOf(plain), ...nouns(plain), ...regularVerbs(plain)])];
}
