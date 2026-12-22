import type { MockExamRepository, MockExamResult } from '../jlpt/MockExam';
import type { JlptLevel } from '../profile/Goal';
import { Store } from './Store';

export class InMemoryMockExamRepository implements MockExamRepository {
  readonly store = new Store<MockExamResult>();
  save = (result: MockExamResult) => this.store.put(result);
  findByLevel = async (level: JlptLevel) =>
    this.store.where((r) => r.level === level).sort((a, b) => b.takenAt.getTime() - a.takenAt.getTime());
}
