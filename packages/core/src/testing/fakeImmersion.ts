import {
  newDictionaryEntry, type Dictionary, type DictionaryEntry, type DictionaryMatch, type OnlineDictionary,
} from '../dictionary/Dictionary';
import type { Correction, SentenceCorrector } from '../immersion/SentenceCorrector';

const WORDS: Record<string, DictionaryMatch> = {
  また明日ね: { reading: 'また あした ね', meaning: 'até amanhã' },
  また明日: { reading: 'また あした', meaning: 'até amanhã' },
  気をつけて: { reading: 'き を つけて', meaning: 'tome cuidado' },
  'どうして？': { reading: 'どうして', meaning: 'por quê?' },
  どうして: { reading: 'どうして', meaning: 'por quê' },
  魔法: { reading: 'まほう', meaning: 'magia' },
  食堂: { reading: 'しょくどう', meaning: 'refeitório, restaurante simples' },
  旅: { reading: 'たび', meaning: 'viagem' },
  ありがとう: { reading: 'ありがとう', meaning: 'obrigado' },
  先生: { reading: 'せんせい', meaning: 'professor' },
};

/** Dicionário de poucas palavras. */
export class FakeDictionary implements Dictionary {
  lookup = async (text: string): Promise<DictionaryMatch | null> => WORDS[text] ?? null;

  search = async (text: string): Promise<DictionaryEntry[]> =>
    Object.entries(WORDS)
      .filter(([expression, { reading, meaning }]) => text !== '' && [expression, reading, meaning].some((t) => t.includes(text)))
      .map(([expression, match]) => newDictionaryEntry({ expression, ...match }));

  /** As que começam com as mesmas três letras. */
  similar = async (text: string): Promise<DictionaryEntry[]> =>
    Object.entries(WORDS)
      .filter(([, { meaning }]) => text.length > 2 && meaning.startsWith(text.slice(0, 3)))
      .map(([expression, match]) => newDictionaryEntry({ expression, ...match }));
}

/** Responde o que o teste puser em `entries` e guarda o que foi buscado. */
export class FakeOnlineDictionary implements OnlineDictionary {
  entries: DictionaryEntry[] = [];
  offline = false;
  readonly searches: string[] = [];

  search = async (text: string): Promise<DictionaryEntry[]> => {
    this.searches.push(text);
    if (this.offline) throw new Error('Sem conexão.');
    return this.entries;
  };
}

/** Só conhece dois ajustes previsíveis: "だでした" e a falta do ponto final. */
export class FakeSentenceCorrector implements SentenceCorrector {
  correct = async (sentence: string): Promise<Correction> => {
    if (sentence.includes('だでした')) {
      return {
        corrected: sentence.replace('だでした', 'でした'),
        explanation: 'Adjetivos com な no passado usam でした direto, sem だ.',
      };
    }
    if (!/[。！？!?]$/.test(sentence)) {
      return { corrected: `${sentence}。`, explanation: 'Termine a frase com o ponto japonês 。' };
    }
    return { corrected: sentence, explanation: null };
  };
}
