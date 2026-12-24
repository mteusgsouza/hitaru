import {
  ankiDay,
  isDueInSeconds,
  systemClock,
  type AnkiAccess,
  type AnkiCard,
  type AnkiCardProgress,
  type AnkiCardUpdate,
  type AnkiClient,
  type AnkiReview,
  type Clock,
} from '@hitaru/core';
import { AnkiConnectApi, type AnkiAction, type Fetch } from './ankiConnectApi';

/** O que usamos de `cardsInfo`. Card que não existe volta como `{}`. */
interface CardInfo {
  cardId?: number;
  type: number;
  queue: number;
  due: number;
  interval: number;
  factor: number;
  reps: number;
  lapses: number;
  left: number;
  mod: number;
}

type RawReview = Omit<AnkiReview, 'cardId' | 'sentAt'> & { usn: number };

const CHUNK = 200;
/** Quantos dias, para cada lado, procurar um card que revele o "hoje" da coleção. */
const PROBE_DAYS = 30;

function chunks<T>(items: T[]): T[][] {
  return Array.from({ length: Math.ceil(items.length / CHUNK) }, (_, i) => items.slice(i * CHUNK, (i + 1) * CHUNK));
}

const FSRS_KEYS = ['s', 'd', 'lrt'];

/** Os dados do card sem a memória FSRS: ela mudou no Anki e o AnkiConnect não diz para quanto. */
function dataWithoutMemory(data: string): string {
  try {
    const entries = Object.entries(JSON.parse(data || '{}') as Record<string, unknown>);
    return JSON.stringify(Object.fromEntries(entries.filter(([key]) => !FSRS_KEYS.includes(key))));
  } catch {
    return '';
  }
}

/** Sincroniza com o Anki do computador pelo complemento AnkiConnect. */
class AnkiConnectClient implements AnkiClient {
  readonly app = 'anki';
  readonly canPull = true;

  constructor(
    private readonly api: AnkiConnectApi,
    private readonly clock: Clock,
  ) {}

  /** Na primeira vez o Anki pergunta ao usuário se autoriza este site. */
  async connect(): Promise<AnkiAccess> {
    try {
      const { permission } = await this.api.call<{ permission: string }>('requestPermission');
      return permission === 'granted' ? 'ready' : 'denied';
    } catch {
      return 'unreachable';
    }
  }

  async pull(cards: AnkiCard[]): Promise<AnkiCardProgress[]> {
    const firstDay = await this.firstDay();
    const result: AnkiCardProgress[] = [];
    for (const chunk of chunks(cards)) {
      const ids = chunk.map((c) => c.id);
      const infos = await this.api.call<CardInfo[]>('cardsInfo', { cards: ids });
      const found = new Map(infos.filter((i) => i.cardId).map((i) => [i.cardId!, i]));
      const reviews = await this.api.call<Record<string, RawReview[]>>('getReviewsOfCards', { cards: [...found.keys()] });
      for (const card of chunk) {
        const info = found.get(card.id);
        if (info) result.push(progressOf(card, info, reviews[card.id] ?? [], firstDay));
      }
    }
    return result;
  }

  async push(updates: AnkiCardUpdate[]): Promise<AnkiReview[]> {
    const accepted: AnkiReview[] = [];
    for (const chunk of chunks(updates)) {
      const reviews = chunk.flatMap((u) => u.reviews);
      if (reviews.length > 0) await this.api.call('insertReviews', { reviews: reviews.map(reviewTuple) });
      await this.reschedule(chunk.filter((u) => u.reschedule && u.card.queue !== -1).map((u) => u.card));
      accepted.push(...reviews);
    }
    return accepted;
  }

  /** O vencimento vai em dias a partir de hoje; o resto do agendamento, campo a campo. */
  private async reschedule(cards: AnkiCard[]): Promise<void> {
    const today = ankiDay(this.clock.now());
    const byDay = new Map<number, number[]>();
    for (const card of cards) {
      const days = Math.max(0, card.due - today);
      byDay.set(days, [...(byDay.get(days) ?? []), card.id]);
    }
    const dates = [...byDay].map(([days, ids]): AnkiAction => ({ action: 'setDueDate', params: { cards: ids, days: String(days) } }));
    const values = cards.map(({ id, ivl, reps, lapses }): AnkiAction => ({
      action: 'setSpecificValueOfCard',
      params: { card: id, keys: ['ivl', 'reps', 'lapses'], newValues: [ivl, reps, lapses], warning_check: true },
    }));
    await this.api.many([...dates, ...values]);
  }

  /**
   * O AnkiConnect devolve o vencimento em dias desde a criação da coleção, sem dizer quando foi.
   * Um card que vence daqui a N dias revela que dia é hoje nessa conta. null = nenhum serviu.
   */
  private async firstDay(): Promise<number | null> {
    const offsets = Array.from({ length: 2 * PROBE_DAYS + 1 }, (_, i) => i - PROBE_DAYS);
    const query = (days: number) => `prop:due=${days} is:review -is:learn -is:suspended -is:buried -deck:filtered`;
    const found = await this.api.many<number[]>(offsets.map((d) => ({ action: 'findCards', params: { query: query(d) } })));
    const at = found.findIndex((ids) => ids.length > 0);
    if (at < 0) return null;
    const [info] = await this.api.call<CardInfo[]>('cardsInfo', { cards: [found[at]![0]] });
    return info?.cardId ? ankiDay(this.clock.now()) - (info.due - offsets[at]!) : null;
  }
}

function progressOf(card: AnkiCard, info: CardInfo, raw: RawReview[], firstDay: number | null): AnkiCardProgress {
  const reviews = raw.map((r) => reviewOf(r, card.id));
  const { type, queue, factor, reps, lapses, left, mod } = info;
  const data = reps === card.reps ? card.data : dataWithoutMemory(card.data);
  const due = dueOf(info, reviews, firstDay);
  return { card: { ...card, type, queue, due, ivl: info.interval, factor, reps, lapses, left, mod, data }, reviews };
}

const reviewOf = ({ id, ease, ivl, lastIvl, factor, time, type }: RawReview, cardId: number): AnkiReview => ({
  id, cardId, ease, ivl, lastIvl, factor, time, type,
});

function dueOf({ type, due, interval }: CardInfo, reviews: AnkiReview[], firstDay: number | null): number {
  if (type === 0 || isDueInSeconds(due)) return due;
  if (firstDay !== null) return due + firstDay;
  const last = Math.max(0, ...reviews.filter((r) => r.ease > 0).map((r) => r.id));
  return ankiDay(new Date(last)) + interval;
}

const reviewTuple = (r: AnkiReview) => [r.id, r.cardId, -1, r.ease, r.ivl, r.lastIvl, r.factor, r.time, r.type];

export const createAnkiConnect = (fetch: Fetch, clock: Clock = systemClock, url = 'http://127.0.0.1:8765'): AnkiClient =>
  new AnkiConnectClient(new AnkiConnectApi(fetch, url), clock);
