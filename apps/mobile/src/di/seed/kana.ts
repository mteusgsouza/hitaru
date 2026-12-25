import type { SeedEntry } from './buildDeck';

type Script = 'hiragana' | 'katakana';
/** Uma linha do silabário: os sons e, na mesma ordem, como cada escrita os representa. */
type Table = { sounds: string } & Record<Script, string>;

const SCRIPTS: Script[] = ['hiragana', 'katakana'];

const BASIC: Table = {
  sounds:
    'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ' +
    'ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n',
  hiragana: 'あ い う え お か き く け こ さ し す せ そ た ち つ て と な に ぬ ね の は ひ ふ へ ほ ま み む め も や ゆ よ ら り る れ ろ わ を ん',
  katakana: 'ア イ ウ エ オ カ キ ク ケ コ サ シ ス セ ソ タ チ ツ テ ト ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ マ ミ ム メ モ ヤ ユ ヨ ラ リ ル レ ロ ワ ヲ ン',
};

const VOICED: Table = {
  sounds: 'ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po',
  hiragana: 'が ぎ ぐ げ ご ざ じ ず ぜ ぞ だ ぢ づ で ど ば び ぶ べ ぼ ぱ ぴ ぷ ぺ ぽ',
  katakana: 'ガ ギ グ ゲ ゴ ザ ジ ズ ゼ ゾ ダ ヂ ヅ デ ド バ ビ ブ ベ ボ パ ピ プ ペ ポ',
};

const COMBINED: Table = {
  sounds:
    'kya kyu kyo sha shu sho cha chu cho nya nyu nyo hya hyu hyo mya myu myo rya ryu ryo ' +
    'gya gyu gyo ja ju jo bya byu byo pya pyu pyo',
  hiragana:
    'きゃ きゅ きょ しゃ しゅ しょ ちゃ ちゅ ちょ にゃ にゅ にょ ひゃ ひゅ ひょ みゃ みゅ みょ りゃ りゅ りょ ' +
    'ぎゃ ぎゅ ぎょ じゃ じゅ じょ びゃ びゅ びょ ぴゃ ぴゅ ぴょ',
  katakana:
    'キャ キュ キョ シャ シュ ショ チャ チュ チョ ニャ ニュ ニョ ヒャ ヒュ ヒョ ミャ ミュ ミョ リャ リュ リョ ' +
    'ギャ ギュ ギョ ジャ ジュ ジョ ビャ ビュ ビョ ピャ ピュ ピョ',
};

/** Soam como じ e ず: sem a linha, a mesma pergunta teria duas respostas. */
const SAME_SOUND = 'ぢづヂヅ';

function entriesOf(table: Table, script: Script): SeedEntry[] {
  const sounds = table.sounds.split(' ');
  return table[script].split(' ').map((expression, i) => {
    const reading = sounds[i] ?? '';
    const row = SAME_SOUND.includes(expression) ? ' (linha do “ta”)' : '';
    return { expression, reading, meaning: `“${reading}” em ${script}${row}` };
  });
}

/** Passo que, em 46 kana, percorre todos sem deixar vizinhos juntos. */
const MIX_STEP = 17;
const mixed = (entries: SeedEntry[]) => entries.map((_, i) => entries[(i * MIX_STEP) % entries.length]!);

export const KANA_ENTRIES = SCRIPTS.flatMap((script) => entriesOf(BASIC, script));
export const VOICED_ENTRIES = SCRIPTS.flatMap((script) => entriesOf(VOICED, script));
export const COMBINED_ENTRIES = SCRIPTS.flatMap((script) => entriesOf(COMBINED, script));
export const MIXED_HIRAGANA = mixed(entriesOf(BASIC, 'hiragana'));
export const MIXED_KATAKANA = mixed(entriesOf(BASIC, 'katakana'));

/** Kana que se confundem e o que olhar para não errar. */
const LOOKALIKES: [string, string][] = [
  ['あお', 'お tem um traço solto à direita; あ, não'],
  ['いり', 'Em い o traço da esquerda é o maior; em り, o da direita'],
  ['きさち', 'き tem dois traços deitados; さ, um; em ち, a barriga vira para a direita'],
  ['ぬめ', 'ぬ termina num laço; め, não'],
  ['ねれわ', 'ね termina num laço; れ abre para fora; わ fecha para dentro'],
  ['るろ', 'る termina num laço; ろ, não'],
  ['はほ', 'は tem um traço deitado à direita; ほ tem dois'],
  ['こに', 'に é こ com um traço em pé à esquerda'],
  ['たな', 'た termina com dois traços curtos; な, com um laço'],
  ['くへ', 'く fica em pé; へ, deitado'],
  ['しつ', 'し desce e vira para cima; つ fica deitado'],
  ['シツ', 'Os traços curtos de シ ficam um sobre o outro; os de ツ, lado a lado'],
  ['ソン', 'O traço curto de ソ fica em pé; o de ン, deitado'],
  ['クケタ', 'タ é ク com um traço no meio; em ケ, a perna sai do meio do traço deitado'],
  ['ウワフ', 'ウ é ワ com um traço em cima; フ é ワ sem o traço da esquerda'],
  ['スヌ', 'Em ヌ o segundo traço cruza o primeiro; em ス, só encosta'],
  ['コユ', 'Em ユ o traço de baixo passa para fora; em コ, não'],
  ['チテ', 'Em チ a perna cruza o traço deitado; em テ, só sai do de baixo'],
  ['ナメ', 'ナ é uma cruz; メ, um xis'],
  ['アマ', 'ア tem uma perna comprida; マ, um traço curto'],
  ['ルレ', 'ル é レ com mais um traço à esquerda'],
];

const byChar = new Map(KANA_ENTRIES.map((entry) => [entry.expression, entry]));

export const LOOKALIKE_KANA: SeedEntry[] = LOOKALIKES.flatMap(([chars, tip]) =>
  [...chars].map((char) => ({ ...byChar.get(char)!, extra: { example: [...chars].join(' ⇄ '), translation: tip } })),
);
