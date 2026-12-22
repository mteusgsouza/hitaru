import { gradeExam, type MockExam, type MockExamRepository, type MockExamResult } from '../jlpt/MockExam';
import type { Clock } from '../shared/clock';
import type { IdGenerator, MockExamId } from '../shared/ids';

/** Corrige o simulado e guarda o resultado; não mexe no agendamento dos cards. */
export class SubmitMockExam {
  constructor(private readonly deps: { exams: MockExamRepository; ids: IdGenerator; clock: Clock }) {}

  async execute({ level, questions }: MockExam, answers: readonly (number | null | undefined)[]): Promise<MockExamResult> {
    const result: MockExamResult = {
      id: this.deps.ids.next() as MockExamId,
      level,
      takenAt: this.deps.clock.now(),
      scores: gradeExam(questions, answers),
    };
    await this.deps.exams.save(result);
    return result;
  }
}
