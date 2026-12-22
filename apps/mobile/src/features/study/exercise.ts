import type { Rating, StudyItem } from '@hitaru/core';
import type { ReactNode } from 'react';

/** O que toda tela de exercício recebe; a sessão (fila e agendamento) é a mesma em todos os modos. */
export interface ExerciseProps {
  item: StudyItem;
  /** Progresso da sessão, no topo da tela. */
  header: ReactNode;
  /** Intervalo previsto de cada botão de resposta. */
  intervals: Record<Rating, string>;
  onRate: (rating: Rating) => void;
}
