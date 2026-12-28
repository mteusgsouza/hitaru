/* global URL */
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { readJmdict } from './readJmdict.mjs';
import { hashOf, lineOf, problemOf } from './translation.mjs';

const XML = `<JMdict>
<entry><ent_seq>1</ent_seq>
<k_ele><keb>食べる</keb><ke_pri>ichi1</ke_pri><ke_pri>nf25</ke_pri></k_ele>
<k_ele><keb>喰べる</keb></k_ele><k_ele><keb>𩜙べる</keb><ke_inf>&iK;</ke_inf></k_ele>
<r_ele><reb>たべる</reb><re_pri>ichi1</re_pri></r_ele>
<sense><pos>&v1;</pos><pos>&vt;</pos><gloss>to eat</gloss></sense>
<sense><misc>&arch;</misc><gloss>to receive</gloss></sense>
<sense><gloss>to live on (e.g. a salary)</gloss><gloss>R&amp;D</gloss></sense></entry>
<entry><ent_seq>2</ent_seq>
<k_ele><keb>貴方</keb><ke_pri>ichi1</ke_pri></k_ele><r_ele><reb>あなた</reb></r_ele>
<sense><pos>&pn;</pos><misc>&uk;</misc><gloss>you</gloss></sense></entry>
<entry><ent_seq>3</ent_seq><r_ele><reb>ヽ</reb></r_ele><sense><pos>&unc;</pos><gloss>mark</gloss></sense></entry>
</JMdict>`;

function read(xml) {
  const file = join(mkdtempSync(join(tmpdir(), 'jmdict-')), 'JMdict_e.gz');
  writeFileSync(file, gzipSync(xml));
  return readJmdict(file);
}

describe('leitura do JMdict', () => {
  it('fica só com as palavras comuns, sem sentidos antigos nem grafias irregulares', () => {
    const [eat, you, ...others] = read(XML);
    expect(others).toEqual([]);
    expect(eat).toMatchObject({ id: 1, expression: '食べる', reading: 'たべる', forms: ['喰べる'], group: 25 });
    expect(eat.senses.map((s) => [s.parts, s.glosses])).toEqual([
      [['v1', 'vt'], ['to eat']], [['v1', 'vt'], ['to live on (e.g. a salary)', 'R&D']],
    ]);
    // Escrita quase sempre em kana: o kanji vira outra grafia.
    expect(you).toMatchObject({ expression: 'あなた', reading: 'あなた', forms: ['貴方'] });
  });

  it('percebe quando o inglês muda', () => {
    const line = lineOf(read(XML)[0]);
    expect(line).toBe('食べる|たべる|v1,vt: to eat ; v1,vt: to live on (e.g. a salary), R&D');
    expect(hashOf(lineOf(read(XML.replace('to eat', 'to devour'))[0]))).not.toBe(hashOf(line));
  });
});

describe('dados traduzidos', () => {
  const textOf = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');
  const words = JSON.parse(textOf('../src/data/words.json'));
  const sources = textOf('../data/sources.txt').trim().split(/\r?\n/);

  it('cada palavra tem a sua origem no JMdict, sem repetir', () => {
    expect(sources).toHaveLength(words.length);
    expect(sources.filter((line) => !/^\d{7} [0-9a-f]{8}$/.test(line))).toEqual([]);
    expect(new Set(sources.map((line) => line.split(' ')[0])).size).toBe(sources.length);
  });

  it('toda palavra tem leitura em kana e significado em português bem formado', () => {
    expect(words.filter(([expression, reading]) => !/^[ぁ-ゖァ-ヶー・、゛゜]+$/.test(reading || expression))).toEqual([]);
    expect(words.filter(([, , meaning]) => problemOf(meaning))).toEqual([]);
    expect(words.filter(([expression, , , ...forms]) => new Set([expression, ...forms]).size <= forms.length)).toEqual([]);
  });

  it('recusa tradução com defeito', () => {
    const bad = ['', ' comer', 'comer。食', 'comer/beber', 'comer.', 'comer,, beber', '(ao comer)', 'comer (muito', 'a'.repeat(200)];
    expect(bad.map(problemOf).filter((problem) => problem === null)).toEqual([]);
    expect(problemOf('comer; viver de (salário)')).toBeNull();
  });
});
