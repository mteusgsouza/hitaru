import type { SeedDeck } from './buildDeck';
import { CONTENT } from './content';
import { COMBINED_ENTRIES, LOOKALIKE_KANA, MIXED_HIRAGANA, MIXED_KATAKANA, VOICED_ENTRIES } from './kana';
import { SENTENCES_FRIENDS, SENTENCES_N4, SENTENCES_TRAVEL } from './sentences';

type Variation = Omit<SeedDeck, 'category'>;

const inCategory = (category: SeedDeck['category'], decks: Variation[]) => decks.map((deck): SeedDeck => ({ ...deck, category }));

const KANA = inCategory('kana', [
  {
    id: 'official-hiragana-mixed', title: 'Hiragana fora de ordem', description: 'Para reconhecer cada um sem recitar a sequência',
    tags: ['hiragana', 'iniciante'], entries: MIXED_HIRAGANA,
  },
  {
    id: 'official-katakana-mixed', title: 'Katakana fora de ordem', description: 'Para reconhecer cada um sem recitar a sequência',
    tags: ['katakana', 'iniciante'], entries: MIXED_KATAKANA,
  },
  {
    id: 'official-kana-voiced', title: 'Kana com ゛ e ゜', description: 'De か para が, de は para ば e ぱ',
    tags: ['hiragana', 'katakana', 'dakuten'], entries: VOICED_ENTRIES,
  },
  {
    id: 'official-kana-combined', title: 'Kana combinados', description: 'きゃ, しゅ, ちょ e os outros sons de dois sinais',
    tags: ['hiragana', 'katakana'], entries: COMBINED_ENTRIES,
  },
  {
    id: 'official-kana-lookalikes', title: 'Kana parecidos', description: 'シ ou ツ? ぬ ou め? O que olhar para não trocar',
    tags: ['hiragana', 'katakana'], entries: LOOKALIKE_KANA,
  },
  {
    id: 'official-words-hiragana', title: 'Primeiras palavras em hiragana', description: 'Ler palavras inteiras, das mais simples às mais longas',
    tags: ['hiragana', 'palavras', 'iniciante'], entries: CONTENT.wordsHiragana,
  },
  {
    id: 'official-words-katakana', title: 'Primeiras palavras em katakana', description: 'Café, hotel, futebol: leia e reconheça pelo som',
    tags: ['katakana', 'palavras', 'iniciante'], entries: CONTENT.wordsKatakana,
  },
]);

const KANJI = inCategory('kanji', [
  {
    id: 'official-kanji-parts', title: 'Kanji por partes', description: 'Sol + lua = claro: de que pedaços cada um é feito',
    tags: ['radicais', 'componentes'], version: 2, entries: CONTENT.kanjiParts,
  },
  {
    id: 'official-kanji-lookalikes', title: 'Kanji parecidos', description: '土 ou 士? 持 ou 待? O que olhar para não trocar',
    tags: ['confusão'], entries: CONTENT.kanjiLookalikes,
  },
]);

const WORDS = inCategory('vocabulary', [
  {
    id: 'official-questions', title: 'Fazer perguntas', description: 'Quem, onde, quando e quanto, em frases prontas',
    tags: ['perguntas', 'iniciante', 'frases'], entries: CONTENT.questions,
  },
  {
    id: 'official-calendar', title: 'Horas e datas', description: 'Com as leituras que fogem da regra',
    tags: ['números', 'calendário', 'frases'], entries: CONTENT.calendar,
  },
  {
    id: 'official-counters', title: 'Contar coisas', description: 'Garrafas, gatos e livros se contam de jeitos diferentes',
    tags: ['números', 'contadores', 'frases'], entries: CONTENT.counters,
  },
  {
    id: 'official-opposites', title: 'Opostos', description: 'Adjetivos em pares: grande e pequeno, claro e escuro',
    tags: ['adjetivos', 'frases'], entries: CONTENT.opposites,
  },
  {
    id: 'official-verb-pairs', title: 'Verbos em pares', description: 'Abrir a porta (開ける) ou a porta se abrir (開く)',
    tags: ['verbos', 'frases'], entries: CONTENT.verbPairs,
  },
  {
    id: 'official-keigo', title: 'Japonês formal (keigo)', description: 'O que se diz a clientes, chefes e professores',
    tags: ['keigo', 'trabalho', 'frases'], entries: CONTENT.keigo,
  },
  {
    id: 'official-wasei', title: 'Katakana que engana', description: 'マンション não é mansão: palavras que mudaram de sentido',
    tags: ['katakana', 'falsos amigos', 'frases'], version: 2, entries: CONTENT.wasei,
  },
  {
    id: 'official-portuguese', title: 'Palavras que vieram do português', description: 'De pão a パン: a herança dos navegadores',
    tags: ['katakana', 'história', 'cultura', 'frases'], entries: CONTENT.portuguese,
  },
  {
    id: 'official-idioms', title: 'Expressões com o corpo', description: 'Ter o rosto largo é conhecer muita gente',
    tags: ['expressões', 'frases'], entries: CONTENT.idioms,
  },
  {
    id: 'official-proverbs', title: 'Provérbios e ditados', description: 'Sabedoria antiga, também em quatro kanji',
    tags: ['yojijukugo', 'expressões', 'cultura', 'frases'], entries: CONTENT.proverbs,
  },
]);

const BUILDING: SeedDeck['templates'] = ['recognition', 'building'];

const GRAMMAR = inCategory('grammar', [
  {
    id: 'official-forms-te', title: 'Verbos na forma て', description: 'A regra de cada terminação, verbo a verbo',
    tags: ['verbos', 'conjugação'], entries: CONTENT.formsTe,
  },
  {
    id: 'official-forms-verbs', title: 'Verbos: negativo e passado', description: 'De 食べる a 食べない, 食べた e 食べなかった',
    tags: ['verbos', 'conjugação'], entries: CONTENT.formsVerbs,
  },
  {
    id: 'official-forms-adjectives', title: 'Adjetivos em todas as formas', description: 'Negativo, passado e advérbio, com い e com な',
    tags: ['adjetivos', 'conjugação'], entries: CONTENT.formsAdjectives,
  },
  {
    id: 'official-sentences-n4', title: 'Frases do dia a dia N4', description: 'Condições, pedidos e motivos, montando frases',
    tags: ['jlpt', 'n4', 'frases'], templates: BUILDING, entries: SENTENCES_N4,
  },
  {
    id: 'official-sentences-travel', title: 'Frases para viajar', description: 'Perguntas e pedidos para montar antes do embarque',
    tags: ['viagem', 'turismo', 'frases'], templates: BUILDING, entries: SENTENCES_TRAVEL,
  },
  {
    id: 'official-sentences-friends', title: 'Frases entre amigos', description: 'O japonês informal das mensagens, montando frases',
    tags: ['conversa', 'amigos', 'informal', 'frases'], templates: BUILDING, entries: SENTENCES_FRIENDS,
  },
]);

/** O mesmo conteúdo do curso visto por outro ângulo: fora de ordem, em pares, por partes, em frases. */
export const VARIATIONS: SeedDeck[] = [...KANA, ...KANJI, ...WORDS, ...GRAMMAR];
