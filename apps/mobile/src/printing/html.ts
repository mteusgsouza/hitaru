const ENTITIES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** HTML já montado: só sai de `html`, que escapa todo texto que recebe. */
export class Html {
  constructor(readonly text: string) {}
}

type Value = string | number | Html | readonly Html[];

const render = (value: Value): string => {
  if (value instanceof Html) return value.text;
  if (typeof value === 'object') return value.map((v) => v.text).join('');
  return String(value).replace(/[&<>"']/g, (c) => ENTITIES[c]!);
};

/** Títulos e frases são texto livre do usuário: nunca viram marcação. */
export const html = (parts: TemplateStringsArray, ...values: Value[]): Html =>
  new Html(parts.reduce((out, part, i) => out + render(values[i - 1] ?? '') + part));
