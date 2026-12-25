import { SENTENCE_FIELDS } from '@hitaru/core';
import type { SeedEntry } from './buildDeck';
import friends from './data/sentences-friends.json';
import n4 from './data/sentences-n4.json';
import travel from './data/sentences-travel.json';

/** [peças, leitura, tradução, peças que sobram, outras ordens certas?] — frases originais. */
type Row = string[];

/** As peças que sobram nunca formam outra frase válida para a mesma tradução. */
const SENTENCES: Row[] = [
  ['朝|パン|を|食べます', 'あさ パンを たべます', 'Como pão de manhã.', 'が|食べました', 'パン|を|朝|食べます'],
  ['毎日|日本語|を|勉強します', 'まいにち にほんごを べんきょうします', 'Estudo japonês todo dia.', 'に|勉強しました', '日本語|を|毎日|勉強します'],
  ['図書館|で|本|を|読みます', 'としょかんで ほんを よみます', 'Leio um livro na biblioteca.', 'に|書きます', '本|を|図書館|で|読みます'],
  ['友だち|に|会いました', 'ともだちに あいました', 'Encontrei um amigo.', 'を|会います'],
  ['駅|は|どこ|です|か', 'えきは どこですか', 'Onde fica a estação?', 'なに|を'],
  ['明日|学校|へ|行きます', 'あした がっこうへ いきます', 'Amanhã vou à escola.', 'を|来ました', '学校|へ|明日|行きます'],
  ['七時|に|起きます', 'しちじに おきます', 'Acordo às sete.', 'を|寝ます'],
  ['猫|が|好き|です', 'ねこが すきです', 'Gosto de gatos.', 'へ|嫌い'],
  ['この|店|は|安い|です', 'この みせは やすいです', 'Esta loja é barata.', 'その|高い'],
  ['水|を|ください', 'みずを ください', 'Água, por favor.', 'に|です'],
  ['電車|で|会社|へ|行きます', 'でんしゃで かいしゃへ いきます', 'Vou de trem para a empresa.', 'を|来ます', '会社|へ|電車|で|行きます'],
  ['昨日|映画|を|見ました', 'きのう えいがを みました', 'Ontem vi um filme.', 'に|見ます', '映画|を|昨日|見ました'],
  ['部屋|に|猫|が|います', 'へやに ねこが います', 'Há um gato no quarto.', 'を|あります', '猫|が|部屋|に|います'],
  ['日本|へ|行きたい|です', 'にほんへ いきたいです', 'Quero ir ao Japão.', 'を|行きます'],
  ['今日|は|とても|暑い|です', 'きょうは とても あついです', 'Hoje está muito quente.', 'を|寒い'],
  ['少し|休みましょう', 'すこし やすみましょう', 'Vamos descansar um pouco.', 'を|休みました'],
];

const toSentences = (rows: Row[]): SeedEntry[] =>
  rows.map(([segments = '', reading = '', meaning = '', distractors = '', accepted]) => ({
    expression: `${segments.replaceAll('|', '')}${meaning.endsWith('?') ? '' : '。'}`,
    reading,
    meaning,
    extra: {
      [SENTENCE_FIELDS.segments]: segments,
      [SENTENCE_FIELDS.distractors]: distractors,
      ...(accepted ? { [SENTENCE_FIELDS.accepted]: accepted } : {}),
    },
  }));

export const SENTENCES_N5 = toSentences(SENTENCES);
export const SENTENCES_N4 = toSentences(n4);
export const SENTENCES_TRAVEL = toSentences(travel);
export const SENTENCES_FRIENDS = toSentences(friends);
