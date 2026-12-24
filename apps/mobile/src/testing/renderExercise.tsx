import type { StudyItem } from '@hitaru/core';
import type { TestContext } from '@hitaru/core/testing';
import type { ComponentType } from 'react';
import type { ExerciseProps } from '@/features/study/exercise';
import { renderWithServices } from './renderWithServices';

const intervals = { again: '1 min', hard: '1 dia', good: '3 dias', easy: '7 dias' };

/** Renderiza a tela de um modo com os serviços em memória e devolve a resposta dada. */
export async function renderExercise(Exercise: ComponentType<ExerciseProps>, item: StudyItem, ctx: TestContext) {
  const onRate = jest.fn();
  await renderWithServices(<Exercise item={item} header={null} intervals={intervals} onRate={onRate} />, ctx);
  return onRate;
}
