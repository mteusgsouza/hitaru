import type { AnkiDeck, AnkiNoteType } from '@hitaru/core';
import type { SqlDatabase } from '@hitaru/db';

/** Tipo de nota no JSON de `col.models` (só o que usamos; o resto passa intacto). */
interface ModelJson {
  id: number | string;
  name: string;
  type: number;
  css?: string;
  flds: { name: string; ord: number }[];
  tmpls: { name: string; ord: number; qfmt: string; afmt: string }[];
}

export interface CollectionInfo {
  decks: AnkiDeck[];
  noteTypes: AnkiNoteType[];
  /** Fuso em que a coleção foi criada, em minutos a oeste. */
  creationOffset: number | null;
}

const ordered = <T extends { ord: number }>(items: T[]) => [...items].sort((a, b) => a.ord - b.ord);

export function noteTypeFromModel(model: ModelJson): AnkiNoteType {
  return {
    id: Number(model.id),
    name: model.name,
    cloze: model.type === 1,
    fields: ordered(model.flds).map((f) => f.name),
    templates: ordered(model.tmpls).map((t) => ({ name: t.name, front: t.qfmt, back: t.afmt })),
    css: model.css ?? '',
    source: model as unknown as Record<string, unknown>,
  };
}

/** Coleções antigas (e a exportação "compatível"): tudo em JSON numa linha de `col`. */
export async function readSchema11(db: SqlDatabase): Promise<CollectionInfo> {
  const [col] = await db.all<{ models: string; decks: string; conf: string }>('SELECT models, decks, conf FROM col');
  if (!col) throw new Error('coleção sem a tabela col');
  const models = Object.values(JSON.parse(col.models) as Record<string, ModelJson>);
  const decks = Object.values(JSON.parse(col.decks) as Record<string, { id: number | string; name: string }>);
  const { creationOffset } = JSON.parse(col.conf || '{}') as { creationOffset?: number };
  return {
    noteTypes: models.map(noteTypeFromModel),
    decks: decks.map((d) => ({ id: Number(d.id), name: d.name })),
    creationOffset: creationOffset ?? null,
  };
}
