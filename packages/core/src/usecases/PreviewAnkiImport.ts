import type { AnkiNoteType, AnkiPackage } from '../anki/AnkiPackage';
import { guessMapping, mapFields, type FieldMapping } from '../anki/fieldMapping';
import { isHitaruNoteType } from '../anki/hitaruNoteType';
import { groupBy, importGroups } from '../anki/importGroups';
import type { AnkiPackageCodec } from '../anki/ports';
import { isAnswer } from '../anki/schedule';
import type { NoteFields } from '../cards/Note';
import { DomainError } from '../shared/errors';

export interface NoteTypePreview {
  id: number;
  name: string;
  fields: string[];
  noteCount: number;
  mapping: FieldMapping;
  /** false = tipo de nota do próprio app, com campos já conhecidos. */
  adjustable: boolean;
  /** Campos da nota de exemplo, em HTML. */
  sample: string[];
}

export interface AnkiImportPreview {
  pkg: AnkiPackage;
  decks: { title: string; noteCount: number }[];
  noteTypes: NoteTypePreview[];
  cardCount: number;
  reviewCount: number;
  mediaCount: number;
}

const SAMPLE_SIZE = 50;

/** Uma amostra espalhada: o começo do deck costuma ser atípico (kana, avisos). */
function sampleOf<T>(items: T[]): T[] {
  const step = Math.max(1, Math.floor(items.length / SAMPLE_SIZE));
  return items.filter((_, i) => i % step === 0).slice(0, SAMPLE_SIZE);
}

/** Como a nota de exemplo fica com os campos escolhidos. */
export const previewFields = (type: NoteTypePreview, mapping: FieldMapping): NoteFields =>
  mapFields({ ...type, cloze: false, templates: [], css: '' }, type.sample, mapping);

/** Abre um `.apkg` e mostra o que entraria, com a sugestão de campos, sem gravar nada. */
export class PreviewAnkiImport {
  constructor(private readonly deps: { ankiCodec: AnkiPackageCodec }) {}

  async execute(bytes: Uint8Array): Promise<AnkiImportPreview> {
    const pkg = await this.deps.ankiCodec.read(bytes);
    const groups = importGroups(pkg);
    if (groups.length === 0) throw new DomainError('empty_package', 'Este arquivo não tem nenhum card.');
    const byType = groupBy(pkg.notes, (n) => n.noteTypeId);
    return {
      pkg,
      decks: groups.map(({ title, notes }) => ({ title, noteCount: notes.length })),
      noteTypes: pkg.noteTypes.flatMap((type) => this.describe(type, (byType.get(type.id) ?? []).map((n) => n.fields))),
      cardCount: pkg.cards.length,
      reviewCount: pkg.reviews.filter(isAnswer).length,
      mediaCount: pkg.mediaCount,
    };
  }

  private describe(type: AnkiNoteType, notes: string[][]): NoteTypePreview[] {
    const samples = sampleOf(notes);
    const [sample] = samples;
    if (!sample) return [];
    const { id, name, fields } = type;
    const mapping = guessMapping(type, samples);
    return [{ id, name, fields, noteCount: notes.length, mapping, adjustable: !isHitaruNoteType(type), sample }];
  }
}
