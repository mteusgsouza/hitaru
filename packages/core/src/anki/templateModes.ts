import { CARD_TEMPLATES, type CardTemplate } from '../cards/Card';
import type { AnkiNoteType } from './AnkiPackage';
import type { FieldMapping } from './fieldMapping';
import { isHitaruNoteType } from './hitaruNoteType';

/** Campos que aparecem na frente, sem filtros ("furigana:") nem condicionais ("#", "^", "/"). */
function fieldsOnFront(type: AnkiNoteType, front: string): number[] {
  const names = [...front.matchAll(/\{\{([^#^/!}][^}]*)\}\}/g)].map((m) => m[1]!.split(':').pop()!.trim());
  return names.map((name) => type.fields.indexOf(name)).filter((i) => i >= 0);
}

function naturalMode(type: AnkiNoteType, ord: number, { expression, reading, meaning }: FieldMapping): CardTemplate | null {
  const shown = fieldsOnFront(type, type.templates[ord]?.front ?? '');
  if (shown.includes(expression)) return 'recognition';
  if (meaning !== null && shown.includes(meaning)) return 'recall';
  if (reading !== null && shown.includes(reading)) return 'recognition';
  return ord === 0 ? 'recognition' : null;
}

/**
 * Modo de estudo de cada modelo de card, na ordem dos modelos. Cada modo aparece uma vez por nota;
 * o que sobra fica null (não é estudado aqui, mas volta na exportação).
 */
export function modesOfTemplates(type: AnkiNoteType, mapping: FieldMapping): (CardTemplate | null)[] {
  if (isHitaruNoteType(type)) return type.templates.map((t) => CARD_TEMPLATES.find((mode) => mode === t.name) ?? null);
  // No cloze todas as lacunas mostram a mesma frase: só a primeira vira card.
  if (type.cloze) return ['recognition'];
  const taken = new Set<CardTemplate>();
  return type.templates.map((_, ord) => {
    const mode = naturalMode(type, ord, mapping);
    if (!mode || taken.has(mode)) return null;
    taken.add(mode);
    return mode;
  });
}
