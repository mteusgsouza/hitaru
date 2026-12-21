import type { Dictionary, DictionaryMatch } from '../immersion/Dictionary';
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

/** Dicionário de poucas palavras, até existir o adaptador JMdict. */
export class FakeDictionary implements Dictionary {
  lookup = async (text: string): Promise<DictionaryMatch | null> => WORDS[text] ?? null;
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
