import { ankiDay, type AnkiReview } from '@hitaru/core';
import { ANKI_NOW, anAnkiCard, anAnkiReview, FixedClock } from '@hitaru/core/testing';
import { describe, expect, it } from 'vitest';
import type { AnkiAction, Fetch } from './ankiConnectApi';
import { createAnkiConnect } from './AnkiConnectClient';
import { AnkiDroidClient } from './AnkiDroidClient';

const TODAY = ankiDay(ANKI_NOW);
const FIRST_DAY = TODAY - 500;
const card = anAnkiCard({ type: 2, queue: 2, due: TODAY + 4, ivl: 10, factor: 2500, reps: 3, data: '{"pos":1,"s":10,"d":5}' });

type Handler = (params: Record<string, unknown>) => unknown;

/** Um AnkiConnect de mentira que responde no protocolo real e anota o que recebeu. */
function server(handlers: Record<string, Handler>) {
  const calls: AnkiAction[] = [];
  const run = ({ action, params = {} }: AnkiAction): unknown => {
    if (action === 'multi') return { result: (params.actions as AnkiAction[]).map(run), error: null };
    calls.push({ action, params });
    const handler = handlers[action];
    return handler ? { result: handler(params), error: null } : { result: null, error: 'unsupported action' };
  };
  const fetch: Fetch = async (_url, { body }) => ({ json: async () => run(JSON.parse(body) as AnkiAction) });
  return { calls, client: createAnkiConnect(fetch, new FixedClock(ANKI_NOW)) };
}

const info = { cardId: card.id, type: 2, queue: 2, due: 504, interval: 10, factor: 2500, reps: 3, lapses: 0, left: 0, mod: 1 };

describe('AnkiConnect', () => {
  it('pede permissão e distingue recusa de Anki fechado', async () => {
    expect(await server({ requestPermission: () => ({ permission: 'granted' }) }).client.connect()).toBe('ready');
    expect(await server({ requestPermission: () => ({ permission: 'denied' }) }).client.connect()).toBe('denied');
    const closed = createAnkiConnect(async () => Promise.reject(new TypeError('Failed to fetch')));
    expect(await closed.connect()).toBe('unreachable');
  });

  it('lê o progresso convertendo os dias da coleção', async () => {
    const { client } = server({
      findCards: ({ query }) => (String(query).startsWith('prop:due=2 ') ? [77] : []),
      cardsInfo: ({ cards }) => ((cards as number[])[0] === 77 ? [{ ...info, cardId: 77, due: 502 }] : [{ ...info, reps: 4 }, {}]),
      getReviewsOfCards: () => ({ [card.id]: [{ id: 5, usn: 1, ease: 3, ivl: 10, lastIvl: 4, factor: 0, time: 9, type: 1 }] }),
    });
    const pulled = await client.pull([card, anAnkiCard({ id: 404 })]);
    expect(pulled).toHaveLength(1);
    expect(pulled[0]?.card).toMatchObject({ due: FIRST_DAY + 504, reps: 4, data: '{"pos":1}' });
    expect(pulled[0]?.reviews).toEqual([{ id: 5, cardId: card.id, ease: 3, ivl: 10, lastIvl: 4, factor: 0, time: 9, type: 1 }]);
  });

  it('sem card que revele o dia, usa a última resposta mais o intervalo', async () => {
    const { client } = server({
      findCards: () => [],
      cardsInfo: () => [info],
      getReviewsOfCards: () => ({ [card.id]: [{ ...anAnkiReview(), usn: 0 }] }),
    });
    const [pulled] = await client.pull([card]);
    expect(pulled?.card).toMatchObject({ due: TODAY - 6 + 10, data: card.data });
  });

  it('envia o histórico e reagenda só quem precisa', async () => {
    const { client, calls } = server({ insertReviews: () => null, setDueDate: () => true, setSpecificValueOfCard: () => [true] });
    const review = anAnkiReview();
    const late = { ...card, id: 2, due: TODAY - 3 };
    const accepted = await client.push([
      { card, reviews: [review], reschedule: true },
      { card: late, reviews: [], reschedule: true },
      { card: { ...card, id: 3 }, reviews: [], reschedule: false },
      { card: { ...card, id: 4, queue: -1 }, reviews: [], reschedule: true },
    ]);
    expect(accepted).toEqual([review]);
    expect(calls.map((c) => c.action)).toEqual(['insertReviews', 'setDueDate', 'setDueDate', 'setSpecificValueOfCard', 'setSpecificValueOfCard']);
    expect(calls[0]?.params?.reviews).toEqual([[review.id, card.id, -1, 3, 12, 4, 2500, 5000, 1]]);
    expect(calls.slice(1, 3).map((c) => c.params)).toEqual([{ cards: [card.id], days: '4' }, { cards: [2], days: '0' }]);
    expect(calls[3]?.params).toEqual({ card: card.id, keys: ['ivl', 'reps', 'lapses'], newValues: [10, 3, 0], warning_check: true });
  });

  it('mostra o motivo quando o Anki recusa', async () => {
    const { client } = server({});
    await expect(client.push([{ card, reviews: [anAnkiReview()], reschedule: false }])).rejects.toThrow('unsupported action');
  });
});

describe('AnkiDroid', () => {
  const bridge = (known: string[], log: unknown[] = []) => ({
    isInstalled: () => true,
    requestPermission: async () => true,
    answerCard: async (...args: [string, number, number, number]) => {
      log.push(args);
      return known.includes(args[0]);
    },
  });

  it('repete as respostas e marca quando foram enviadas', async () => {
    const log: unknown[] = [];
    const client = new AnkiDroidClient(bridge(['1001'], log), () => 42);
    const missing = { ...card, noteId: 9 };
    const reviews: AnkiReview[] = [anAnkiReview({ id: 1 }), anAnkiReview({ id: 2, ease: 1 })];
    const accepted = await client.push([
      { card, reviews, reschedule: true },
      { card: missing, reviews, reschedule: true },
    ]);
    expect(accepted).toEqual(reviews.map((r) => ({ ...r, sentAt: 42 })));
    expect(log).toEqual([['1001', 0, 3, 5000], ['1001', 0, 1, 5000], ['9', 0, 3, 5000]]);
  });

  it('avisa se não está instalado ou se o usuário negou', async () => {
    expect(await new AnkiDroidClient({ ...bridge([]), isInstalled: () => false }).connect()).toBe('unreachable');
    expect(await new AnkiDroidClient({ ...bridge([]), requestPermission: async () => false }).connect()).toBe('denied');
    expect(await new AnkiDroidClient(bridge([])).connect()).toBe('ready');
  });
});
