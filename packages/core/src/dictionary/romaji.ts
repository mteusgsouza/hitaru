const VOWELS = 'aiueo';
const ROWS: Record<string, string> = {
  '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと', d: 'だぢづでど',
  n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ',
};
const SMALL: Record<string, string> = { a: 'ゃ', u: 'ゅ', o: 'ょ' };

function buildSyllables(): Map<string, string> {
  const table = new Map<string, string>([
    ['shi', 'し'], ['chi', 'ち'], ['tsu', 'つ'], ['fu', 'ふ'], ['ji', 'じ'],
    ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'], ['wa', 'わ'], ['wo', 'を'], ["n'", 'ん'],
  ]);
  for (const [consonant, row] of Object.entries(ROWS)) {
    [...row].forEach((kana, i) => table.set(consonant + VOWELS[i]!, kana));
    if (consonant) for (const [vowel, small] of Object.entries(SMALL)) table.set(`${consonant}y${vowel}`, row[1]! + small);
  }
  for (const [start, kana] of [['sh', 'し'], ['ch', 'ち'], ['j', 'じ']] as const) {
    for (const [vowel, small] of Object.entries(SMALL)) table.set(start + vowel, kana + small);
  }
  return table;
}

const SYLLABLES = buildSyllables();
const LONG: Record<string, string> = { ā: 'aa', ī: 'ii', ū: 'uu', ē: 'ee', ō: 'ou' };

/** "taberu" → "たべる"; null quando o texto não é japonês em letras latinas. */
export function romajiToHiragana(text: string): string | null {
  let rest = text.toLowerCase().replace(/[āīūēō]/g, (c) => LONG[c]!).replace(/[\s-]/g, '');
  if (!rest) return null;
  let kana = '';
  while (rest) {
    const length = [3, 2, 1].find((n) => SYLLABLES.has(rest.slice(0, n)));
    if (length) {
      kana += SYLLABLES.get(rest.slice(0, length))!;
      rest = rest.slice(length);
    } else if (/^n(?![aiueoy])/.test(rest)) {
      kana += 'ん';
      rest = rest.slice(1);
    } else if (/^(?:([kgsztdhbpmrjc])\1|tch)/.test(rest)) {
      kana += 'っ';
      rest = rest.slice(1);
    } else return null;
  }
  return kana;
}
