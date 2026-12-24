import { describe, expect, it } from 'vitest';
import type { MockExamResult } from '../../jlpt/MockExam';
import type { MockExamId } from '../../shared/ids';
import type { MakeRepositories } from './types';

const result = (id: string, day: number, level: MockExamResult['level'] = 'N5'): MockExamResult => ({
  id: id as MockExamId,
  level,
  takenAt: new Date(2026, 11, day, 10),
  durationMs: 540_000,
  scores: [{ section: 'language', correct: 7, total: 12 }],
});

export function examContract(make: MakeRepositories): void {
  describe('simulados', () => {
    it('lista os do nível, do mais recente para o mais antigo', async () => {
      const { exams } = await make();
      await exams.save(result('novo', 20));
      await exams.save(result('antigo', 3));
      await exams.save(result('outro', 21, 'N4'));
      expect(await exams.findByLevel('N5')).toEqual([result('novo', 20), result('antigo', 3)]);
      expect(await exams.findByLevel('N1')).toEqual([]);
    });

    it('lista todos os níveis, inclusive os antigos sem duração', async () => {
      const { exams } = await make();
      const old = { ...result('antigo', 3), durationMs: null };
      await exams.save(old);
      await exams.save(result('novo', 21, 'N4'));
      expect(await exams.findAll()).toEqual([result('novo', 21, 'N4'), old]);
    });
  });
}
