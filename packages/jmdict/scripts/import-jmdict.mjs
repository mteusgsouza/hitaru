/* global Buffer, URL, fetch, console, process */
// Atualiza os dados com o JMdict do dia (CC BY-SA 4.0, ver NOTICE.md). O que não mudou mantém a tradução; o resto vai para
// `pending.txt`. Com as traduções em `translated.txt`, rode de novo: elas entram nos dados.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readJmdict } from './readJmdict.mjs';
import { hashOf, lineOf, problemOf } from './translation.mjs';

const SOURCE = 'https://www.edrdg.org/pub/Nihongo/JMdict_e.gz';
const WORDS = new URL('../src/data/words.json', import.meta.url);
/** Uma linha para cada palavra, na mesma ordem: número no JMdict e resumo do inglês traduzido. Não vai para o app. */
const SOURCES = new URL('../data/sources.txt', import.meta.url);
const PENDING = new URL('../data/pending.txt', import.meta.url);
const TRANSLATED = new URL('../data/translated.txt', import.meta.url);

const linesOf = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split(/\r?\n/).filter(Boolean) : []);

/** Sem um caminho, baixa o arquivo do dia. */
async function jmdictFile(path) {
  if (path) return path;
  const response = await fetch(SOURCE);
  if (!response.ok) throw new Error(`JMdict: HTTP ${response.status}`);
  const target = join(tmpdir(), 'JMdict_e.gz');
  writeFileSync(target, Buffer.from(await response.arrayBuffer()));
  return target;
}

/** O que já está traduzido: número → { hash, meaning }. */
function currentTranslations() {
  const words = existsSync(WORDS) ? JSON.parse(readFileSync(WORDS, 'utf8')) : [];
  return new Map(linesOf(SOURCES).map((line, i) => {
    const [id, hash] = line.split(' ');
    return [Number(id), { hash, meaning: words[i][2] }];
  }));
}

/** As linhas "número|significado" de `translated.txt`. */
function newTranslations() {
  return new Map(linesOf(TRANSLATED).map((line) => {
    const at = line.indexOf('|');
    const meaning = line.slice(at + 1);
    const problem = problemOf(meaning);
    if (problem) throw new Error(`${line}: ${problem}`);
    return [Number(line.slice(0, at)), meaning];
  }));
}

const current = currentTranslations();
const added = newTranslations();
const words = readJmdict(await jmdictFile(process.argv[2])).sort((a, b) => a.group - b.group || a.id - b.id);

const rows = [];
const sources = [];
const pending = [];
for (const word of words) {
  const line = lineOf(word);
  const hash = hashOf(line);
  const known = added.has(word.id) ? { hash, meaning: added.get(word.id) } : current.get(word.id);
  if (known?.hash !== hash) pending.push(`${word.id}|${line}`);
  // Se o inglês mudou, a tradução antiga vale até chegar a nova.
  if (!known) continue;
  const reading = word.reading === word.expression ? '' : word.reading;
  rows.push(JSON.stringify([word.expression, reading, known.meaning, ...word.forms]));
  sources.push(`${word.id} ${known.hash}`);
}

writeFileSync(WORDS, `[\n${rows.join(',\n')}\n]\n`);
writeFileSync(SOURCES, `${sources.join('\n')}\n`);
if (pending.length > 0) writeFileSync(PENDING, `${pending.join('\n')}\n`);
else rmSync(PENDING, { force: true });
rmSync(TRANSLATED, { force: true });
console.log(`${rows.length} palavras gravadas; ${pending.length} para traduzir${pending.length > 0 ? ' em data/pending.txt' : ''}.`);
