/* global URL, fetch, console */
// Baixa do KanjiVG (CC BY-SA 3.0, ver NOTICE.md) os traços de kana, kanji N5 e dos decks oficiais.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

const SOURCE = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/master/kanji';
const SEED = new URL('../../../apps/mobile/src/di/seed/', import.meta.url);
const TARGET = new URL('../src/data/strokes.json', import.meta.url);
const PARALLEL = 16;

const N5 =
  '日一国人年大十二本中長出三時行見月分後前生五間上東四今金九入学高円子外八六下来気小七山話女北午百書先名川千' +
  '水半男西電校語土木聞食車何南万毎白天母火右読友左休父雨口目手新安買立飲会駅社道店魚空花足耳言多少古';
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => String.fromCodePoint(from + i));
const KANA = [...range(0x3041, 0x3093), ...range(0x30a1, 0x30f4), 'ー'];

const textOf = (path) => readFileSync(new URL(path, SEED), 'utf8');
const sources = readdirSync(SEED).filter((file) => file.endsWith('.ts')).map(textOf);
// Das listas, só as palavras que viram card: ninguém escreve à mão uma frase inteira nem as alternativas de um exercício.
const lists = readdirSync(new URL('data/', SEED)).filter((file) => !/^(sentences-|relation-words|dictionary-words)/.test(file));
const words = lists.flatMap((file) => JSON.parse(textOf(`data/${file}`)).map(([word]) => word));
const seedKanji = [...sources, ...words].join('').match(/\p{Script=Han}/gu) ?? [];
const chars = [...new Set([...KANA, ...N5, ...seedKanji])];
/** Os que já temos não são baixados de novo. Para refazer tudo, apague o arquivo. */
const known = existsSync(TARGET) ? JSON.parse(readFileSync(TARGET, 'utf8')) : {};

async function strokesOf(char) {
  if (Object.hasOwn(known, char)) return known[char];
  const code = char.codePointAt(0).toString(16).padStart(5, '0');
  const response = await fetch(`${SOURCE}/${code}.svg`);
  if (!response.ok) throw new Error(`${char} (${code}): HTTP ${response.status}`);
  return [...(await response.text()).matchAll(/<path[^>]*\sd="([^"]+)"/g)].map((m) => m[1]);
}

const result = {};
for (let i = 0; i < chars.length; i += PARALLEL) {
  const batch = chars.slice(i, i + PARALLEL);
  const strokes = await Promise.all(batch.map(strokesOf));
  batch.forEach((char, j) => (result[char] = strokes[j]));
}
const lines = Object.entries(result).map(([char, strokes]) => `${JSON.stringify(char)}:${JSON.stringify(strokes)}`);
writeFileSync(TARGET, `{\n${lines.join(',\n')}\n}\n`);
console.log(`${chars.length} caracteres gravados.`);
