/** Nomes do dicionário online → português; o primeiro que combina vale. */
const LABELS: [RegExp, string][] = [
  [/^noun.*suru|suru verb/i, 'verbo com する'],
  [/godan verb/i, 'verbo do grupo 1'],
  [/ichidan verb/i, 'verbo do grupo 2'],
  [/kuru verb/i, 'verbo irregular'],
  [/intransitive/i, 'intransitivo'],
  [/transitive/i, 'transitivo'],
  [/auxiliary/i, 'auxiliar'],
  [/^i-adjective/i, 'adjetivo い'],
  [/^na-adjective/i, 'adjetivo な'],
  [/which may take.*'no'|pre-noun|prenominal/i, 'antes de substantivo'],
  [/adverb/i, 'advérbio'],
  [/pronoun/i, 'pronome'],
  [/counter/i, 'contador'],
  [/numeric/i, 'número'],
  [/expression/i, 'expressão'],
  [/particle/i, 'partícula'],
  [/conjunction/i, 'conjunção'],
  [/interjection/i, 'interjeição'],
  [/prefix/i, 'prefixo'],
  [/suffix/i, 'sufixo'],
  [/noun/i, 'substantivo'],
];

/** "Godan verb with 'mu' ending" → "verbo do grupo 1". O que não conhecemos fica de fora. */
export const partsText = (parts: string[]): string =>
  [...new Set(parts.flatMap((part) => LABELS.find(([pattern]) => pattern.test(part))?.[1] ?? []))].join(', ');
