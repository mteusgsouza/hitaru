import type { StudyItem } from '@hitaru/core';
import type { TestContext } from '@hitaru/core/testing';
import { ThemeProvider } from '@hitaru/ui';
import { render } from '@testing-library/react-native';
import type { ComponentType } from 'react';
import { ServicesProvider } from '@/di/ServicesProvider';
import type { ExerciseProps } from '@/features/study/exercise';

const intervals = { again: '1 min', hard: '1 dia', good: '3 dias', easy: '7 dias' };

/** Renderiza a tela de um modo com os serviços em memória e devolve a resposta dada. */
export async function renderExercise(Exercise: ComponentType<ExerciseProps>, item: StudyItem, ctx: TestContext) {
  const onRate = jest.fn();
  const createAdapters = async () => ctx;
  await render(
    <ThemeProvider>
      <ServicesProvider createAdapters={createAdapters} clock={ctx.clock}>
        <Exercise item={item} header={null} intervals={intervals} onRate={onRate} />
      </ServicesProvider>
    </ThemeProvider>,
  );
  return onRate;
}
