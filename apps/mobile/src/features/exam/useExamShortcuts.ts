import { numberKeys } from '@/features/shortcuts/keys';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { useMockExam } from './useMockExam';

type Exam = ReturnType<typeof useMockExam>;

/** Números escolhem a opção; setas e Enter mudam de questão. */
export function useExamShortcuts({ question, result, index, total, choose, back, next }: Exam): void {
  const running = !!question && !result;
  // Terminar a prova fica só no botão: uma tecla a mais não pode encerrá-la.
  const forward = running && index + 1 < total ? next : null;
  useShortcuts({
    ...numberKeys(running ? question.options : [], (_, i) => choose(i)),
    Enter: forward,
    ArrowRight: forward,
    ArrowLeft: running ? back : null,
  });
}
