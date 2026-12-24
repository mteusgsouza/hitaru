import type { SqlDatabase } from '@hitaru/db';
import { ProtoMessage } from './protobuf';
import { noteTypeFromModel, type CollectionInfo } from './schema11';

interface NoteTypeRow {
  id: number;
  name: string;
  mtime_secs: number;
  /** Em hexadecimal. */
  config: string;
}

interface PartRow {
  ntid: number;
  ord: number;
  name: string;
  /** Em hexadecimal. */
  config: string;
}

/** Números dos campos em `notetypes.proto`, do Anki. */
const TYPE = { kind: 1, sortField: 2, css: 3, latexPre: 5, latexPost: 6, latexSvg: 7 };
const FIELD = { sticky: 1, rtl: 2, font: 3, size: 4, description: 5, plainText: 6, collapsed: 7, noSearch: 8 };
const TEMPLATE = { front: 1, back: 2, browserFront: 3, browserBack: 4, browserFont: 6, browserSize: 7 };

/** O expo-sqlite na web estraga blobs; como texto eles chegam inteiros em qualquer SQLite. */
const fromHex = (hex: string) => Uint8Array.from({ length: hex.length / 2 }, (_, i) => parseInt(hex.slice(2 * i, 2 * i + 2), 16));

function fieldJson({ name, ord, config }: PartRow) {
  const c = new ProtoMessage(fromHex(config));
  return {
    name,
    ord,
    sticky: c.number(FIELD.sticky) === 1,
    rtl: c.number(FIELD.rtl) === 1,
    font: c.text(FIELD.font) || 'Arial',
    size: c.number(FIELD.size) || 20,
    description: c.text(FIELD.description),
    plainText: c.number(FIELD.plainText) === 1,
    collapsed: c.number(FIELD.collapsed) === 1,
    excludeFromSearch: c.number(FIELD.noSearch) === 1,
  };
}

function templateJson({ name, ord, config }: PartRow) {
  const c = new ProtoMessage(fromHex(config));
  return {
    name,
    ord,
    qfmt: c.text(TEMPLATE.front),
    afmt: c.text(TEMPLATE.back),
    bqfmt: c.text(TEMPLATE.browserFront),
    bafmt: c.text(TEMPLATE.browserBack),
    did: null,
    bfont: c.text(TEMPLATE.browserFont),
    bsize: c.number(TEMPLATE.browserSize),
  };
}

/** Coleções atuais (`anki21b`): uma tabela por assunto, com a configuração em protobuf. */
export async function readSchema18(db: SqlDatabase): Promise<CollectionInfo> {
  // Sem ORDER BY nem WHERE nos nomes: eles usam a collation "unicase", que só existe no Anki.
  const types = await db.all<NoteTypeRow>('SELECT id, name, mtime_secs, hex(config) AS config FROM notetypes');
  const fields = await db.all<PartRow>('SELECT ntid, ord, name, hex(config) AS config FROM fields');
  const templates = await db.all<PartRow>('SELECT ntid, ord, name, hex(config) AS config FROM templates');
  const decks = await db.all<{ id: number; name: string }>('SELECT id, name FROM decks');
  const config = await db.all<{ key: string; val: string }>('SELECT key, hex(val) AS val FROM config');
  const offset = config.find((c) => c.key === 'creationOffset');

  const noteTypes = types.map(({ id, name, mtime_secs, config: blob }) => {
    const c = new ProtoMessage(fromHex(blob));
    return noteTypeFromModel({
      id,
      name,
      type: c.number(TYPE.kind),
      css: c.text(TYPE.css),
      flds: fields.filter((f) => f.ntid === id).map(fieldJson).sort((a, b) => a.ord - b.ord),
      tmpls: templates.filter((t) => t.ntid === id).map(templateJson).sort((a, b) => a.ord - b.ord),
      ...{
        mod: mtime_secs,
        sortf: c.number(TYPE.sortField),
        latexPre: c.text(TYPE.latexPre),
        latexPost: c.text(TYPE.latexPost),
        latexsvg: c.number(TYPE.latexSvg) === 1,
      },
    });
  });
  return {
    noteTypes,
    decks: decks.map((d) => ({ id: d.id, name: d.name.replaceAll('\x1f', '::') })),
    creationOffset: offset ? Number(new TextDecoder().decode(fromHex(offset.val))) : null,
  };
}
