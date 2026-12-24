import type { MockExamRepository, MockExamResult } from '../jlpt/MockExam';
import type { JlptLevel } from '../profile/Goal';
import { Store } from './Store';

export class InMemoryMockExamRepository implements MockExamRepository {
  readonly store = new Store<MockExamResult>();
  save = (result: MockExamResult) => this.store.put(result);
  findAll = async () => this.store.where(() => true).sort((a, b) => b.takenAt.getTime() - a.takenAt.getTime());
  findByLevel = async (level: JlptLevel) => (await this.findAll()).filter((r) => r.level === level);
}
