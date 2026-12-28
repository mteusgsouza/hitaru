import type { ChallengeItem, ChallengeView, ImmersionKind, WeeklyChallenge } from '@hitaru/core';

/** Enunciados por tema (3 por mídia, 7 livres, como no core); `{n}` é a quantidade de frases. */
const PROMPTS: Record<ImmersionKind | 'free', string[]> = {
  anime: [
    'Escreva {n} frases sobre o anime que você viu',
    'Descreva um personagem de anime em {n} frases',
    'Diga o que você achou do episódio em {n} frases',
  ],
  series: [
    'Escreva {n} frases sobre a série que você viu',
    'Conte uma cena da série em {n} frases',
    'Descreva um lugar da série em {n} frases',
  ],
  video: [
    'Escreva {n} frases sobre o vídeo que você viu',
    'Resuma o vídeo em {n} frases',
    'Diga o que você achou do vídeo em {n} frases',
  ],
  live: [
    'Escreva {n} frases que você mandaria no chat da live',
    'Conte o que aconteceu na live em {n} frases',
    'Descreva quem fazia a live em {n} frases',
  ],
  manga: [
    'Escreva {n} frases sobre o mangá que você leu',
    'Conte o que aconteceu no capítulo em {n} frases',
    'Descreva um personagem do mangá em {n} frases',
  ],
  audio: [
    'Escreva {n} frases sobre o que você ouviu',
    'Resuma o que você ouviu em {n} frases',
    'Diga o que você achou do que ouviu em {n} frases',
  ],
  book: [
    'Escreva {n} frases sobre o que você leu',
    'Conte um trecho da leitura com as suas palavras em {n} frases',
    'Diga o que você achou do livro em {n} frases',
  ],
  free: [
    'Escreva {n} frases sobre algo que você viu',
    'Escreva {n} frases sobre o seu dia',
    'Conte o que você vai fazer no fim de semana em {n} frases',
    'Descreva sua comida favorita em {n} frases',
    'Apresente-se em {n} frases',
    'Descreva o lugar onde você está em {n} frases',
    'Conte o que você fez ontem em {n} frases',
  ],
};

export function challengeTitle({ targets }: ChallengeView, challenge: WeeklyChallenge): string {
  if (challenge.type === 'extraCards') return `Responda cards ${targets.cards} vezes nesta semana`;
  const prompts = PROMPTS[challenge.theme ?? 'free'];
  return (prompts[challenge.variant % prompts.length] ?? '').replace('{n}', String(targets.sentences));
}

export function challengeProgress({ targets, cardsDone }: ChallengeView, { challenge, completed }: ChallengeItem): string {
  if (completed) return 'concluído';
  return challenge.type === 'extraCards'
    ? `${cardsDone} de ${targets.cards}`
    : `${challenge.sentences.length} de ${targets.sentences}`;
}

/** "1 de 3 concluídos". */
export function weekProgress({ items }: ChallengeView): string {
  return `${items.filter((i) => i.completed).length} de ${items.length} concluídos`;
}
