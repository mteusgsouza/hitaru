import type { StrokeProblem, WritingGrade } from '@hitaru/handwriting';

const PROBLEMS: Record<StrokeProblem, (n: number) => string> = {
  reversed: (n) => `Traço ${n}: comece pela outra ponta.`,
  order: (n) => `Traço ${n}: ainda não é a vez deste. Confira a ordem.`,
  shape: (n) => `Traço ${n}: confira a posição e a forma.`,
  extra: () => 'Há traços a mais.',
};

export interface Feedback {
  tone: 'success' | 'error';
  message: string;
}

export function feedbackOf({ correct, total, mistake, complete }: WritingGrade): Feedback {
  if (mistake) return { tone: 'error', message: PROBLEMS[mistake.problem](mistake.index + 1) };
  if (complete) return { tone: 'success', message: total === 1 ? 'Traço correto!' : `Os ${total} traços estão corretos!` };
  const done = correct === 1 ? 'Traço 1 correto.' : `Traços 1 a ${correct} corretos.`;
  return { tone: 'success', message: `${done} Comece o próximo no ponto vermelho.` };
}
