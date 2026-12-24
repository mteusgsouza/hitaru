import { describe, expect, it } from 'vitest';
import type { ReviewLog } from '../../review/ReviewLog';
import type { CardId, DeckId } from '../../shared/ids';
import type { MakeRepositories } from './types';

const TODAY = new Date(2026, 4, 10, 0, 0);
const D1 = 'd1' as DeckId;

function aLog(overrides: Partial<ReviewLog> = {}): ReviewLog {
  return {
    cardId: 'c1' as CardId,
    deckId: D1,
    rating: 'good',
    template: 'recognition',
    phaseBefore: 'new',
    reviewedAt: new Date(2026, 4, 10, 9, 0),
    durationMs: 4200,
    ...overrides,
  };
}

export function reviewLogContract(make: MakeRepositories): void {
  describe('histórico de revisões', () => {
    it('lista a partir da data (inclusive), com o modo de cada resposta', async () => {
      const { reviewLogs } = await make();
      const old = aLog({ reviewedAt: new Date(2026, 4, 9) });
      const edge = aLog({ reviewedAt: TODAY, template: 'writing', rating: 'again' });
      for (const log of [old, edge, aLog()]) await reviewLogs.append(log);

      expect(await reviewLogs.listSince(TODAY)).toEqual([edge, aLog()]);
      expect(await reviewLogs.listSince(old.reviewedAt, TODAY)).toEqual([old]);
    });

    it('traz todo o histórico só dos cards pedidos', async () => {
      const { reviewLogs } = await make();
      const other = aLog({ cardId: 'c2' as CardId });
      const old = aLog({ reviewedAt: new Date(2025, 0, 1) });
      await reviewLogs.appendMany([aLog(), other, old]);

      expect(await reviewLogs.findByCards(['c1' as CardId])).toEqual([aLog(), old]);
      expect(await reviewLogs.findByCards([])).toEqual([]);
    });

    it('resume quando se estudou, sem perder um dia nem um modo, mesmo na virada da meia-noite', async () => {
      const { reviewLogs } = await make();
      const lateNight = aLog({ reviewedAt: new Date(TODAY.getTime() - 1) });
      const midnight = aLog({ reviewedAt: TODAY });
      const writing = aLog({ reviewedAt: TODAY, template: 'writing' });
      await reviewLogs.appendMany([lateNight, midnight, aLog({ reviewedAt: new Date(TODAY.getTime() + 1000) }), writing]);

      const moments = await reviewLogs.studyMoments();
      for (const { template, reviewedAt } of [lateNight, midnight, writing]) {
        expect(moments).toContainEqual({ template, at: reviewedAt });
      }
    });

    it('grava em lote e lista por deck, com o intervalo quando há', async () => {
      const { reviewLogs } = await make();
      const logs = [aLog({ intervalMs: 600_000 }), aLog(), aLog({ deckId: 'd2' as DeckId })];
      await reviewLogs.appendMany(logs);
      await reviewLogs.appendMany([]);

      expect(await reviewLogs.findByDeck(D1)).toEqual(logs.slice(0, 2));
    });

    it('conta os cards novos por deck e, se pedido, por modo', async () => {
      const { reviewLogs } = await make();
      const logs = [
        aLog(),
        aLog({ template: 'writing' }),
        aLog({ phaseBefore: 'review' }),
        aLog({ deckId: 'd2' as DeckId }),
        aLog({ reviewedAt: new Date(2026, 4, 9) }),
      ];
      for (const log of logs) await reviewLogs.append(log);

      expect(await reviewLogs.countNewIntroduced([D1], TODAY)).toBe(2);
      expect(await reviewLogs.countNewIntroduced([D1], TODAY, 'writing')).toBe(1);
      expect(await reviewLogs.countNewIntroduced([], TODAY)).toBe(0);
    });
  });
}
