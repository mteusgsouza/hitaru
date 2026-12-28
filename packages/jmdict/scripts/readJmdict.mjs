import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

/** As marcas de "palavra comum" do JMdict. */
const COMMON = /^(news1|ichi1|spec1|spec2|gai1)$/;
/** Sentidos que quase ninguém procura e confundiriam a busca. */
const UNUSED = new Set(['arch', 'obs', 'rare', 'dated', 'vulg']);
/** O grupo de frequência (nf01 = as 500 mais usadas) de quem não tem um. */
const LAST_GROUP = 99;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const decode = (text) => text.replace(/&(amp|lt|gt|quot|apos);/g, (_, name) => ENTITIES[name]);

const all = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}(?: [^>]*)?>([\\s\\S]*?)</${tag}>`, 'g'))].map((m) => m[1]);
const texts = (xml, tag) => all(xml, tag).map(decode);
/** As classes vêm como entidades: "&v1;" → "v1". */
const codes = (xml, tag) => all(xml, tag).map((code) => code.slice(1, -1));

const isCommon = (marks) => marks.some((mark) => COMMON.test(mark));
const groupOf = (marks) => Math.min(LAST_GROUP, ...marks.filter((m) => m.startsWith('nf')).map((m) => Number(m.slice(2))));

const formOf = (tag, prefix) => (xml) => ({
  text: texts(xml, tag)[0],
  marks: texts(xml, `${prefix}_pri`),
  /** Só para a busca, ou escrita irregular, antiga ou rara. */
  odd: codes(xml, `${prefix}_inf`).length > 0,
  only: texts(xml, 're_restr'),
  /** Leitura que não é a pronúncia verdadeira do kanji. */
  loose: xml.includes('<re_nokanji/>'),
});

/** A classe vale também para os sentidos seguintes, até aparecer outra. */
function sensesOf(xml) {
  let parts = [];
  return all(xml, 'sense').map((sense) => {
    const own = codes(sense, 'pos');
    if (own.length > 0) parts = own;
    return {
      parts,
      glosses: texts(sense, 'gloss'),
      about: [...codes(sense, 'field'), ...codes(sense, 'misc')],
      notes: texts(sense, 's_inf'),
      only: [...texts(sense, 'stagk'), ...texts(sense, 'stagr')],
    };
  });
}

const firstCommon = (forms) => forms.find((f) => isCommon(f.marks)) ?? forms.find((f) => !f.odd) ?? forms[0];

function wordOf(xml) {
  const written = all(xml, 'k_ele').map(formOf('keb', 'ke'));
  const spoken = all(xml, 'r_ele').map(formOf('reb', 're'));
  const marks = [...written, ...spoken].flatMap((f) => f.marks);
  if (!isCommon(marks)) return null;

  const senses = sensesOf(xml);
  const kanji = written.length > 0 ? firstCommon(written) : null;
  const fits = spoken.filter((r) => !kanji || (!r.loose && (r.only.length === 0 || r.only.includes(kanji.text))));
  const reading = firstCommon(fits.length > 0 ? fits : spoken).text;
  const inKana = !kanji || senses[0].about.includes('uk');
  const expression = inKana ? reading : kanji.text;
  const used = senses.filter((s) => (s.only.length === 0 || s.only.includes(expression) || s.only.includes(reading)));
  const current = used.filter((s) => !s.about.some((code) => UNUSED.has(code)));
  return {
    id: Number(texts(xml, 'ent_seq')[0]),
    expression,
    reading,
    forms: written.filter((f) => !f.odd && f.text !== expression).map((f) => f.text),
    group: groupOf(marks),
    senses: current.length > 0 ? current : used,
  };
}

/** As palavras comuns do `JMdict_e.gz`, na ordem do arquivo. */
export function readJmdict(path) {
  const xml = gunzipSync(readFileSync(path)).toString('utf8');
  return all(xml, 'entry').map(wordOf).filter(Boolean);
}
