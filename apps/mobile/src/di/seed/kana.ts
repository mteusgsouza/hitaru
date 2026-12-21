import type { SeedEntry } from './buildDeck';

const ROMAJI = (
  'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ' +
  'ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'
).split(' ');

const SCRIPTS = [
  { name: 'hiragana', chars: 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん' },
  { name: 'katakana', chars: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン' },
];

export const KANA_ENTRIES: SeedEntry[] = SCRIPTS.flatMap(({ name, chars }) =>
  [...chars].map((char, i) => ({
    expression: char,
    reading: ROMAJI[i] ?? '',
    meaning: `“${ROMAJI[i]}” em ${name}`,
  })),
);
