import type { AnkiReview } from '../anki/AnkiPackage';
import { groupBy } from '../anki/importGroups';
import { inBatches } from '../anki/importDeck';
import type { AnkiCardLink } from '../anki/links';
import { mergeProgress, type MergedProgress } from '../anki/merge';
import type { AnkiCardProgress, AnkiCardUpdate, AnkiClient } from '../anki/ports';
import { reviewsFromLogs } from '../anki/reviews';
import { ankiFromSrs, changedSince, parseCardData } from '../anki/schedule';
import type { Card } from '../cards/Card';
import type { ReviewLog } from '../review/ReviewLog';
import type { SrsScheduler } from '../review/SrsScheduler';
import type { Clock } from '../shared/clock';
import { DomainError } from '../shared/errors';
import type { DeckId } from '../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';

export interface SyncAnkiDeps {
  ankiClient: AnkiClient | null;
  unitOfWork: UnitOfWork;
  scheduler: SrsScheduler;
  clock: Clock;
}

export interface SyncAnkiResult {
  /** Respostas trazidas do Anki e enviadas para ele. */
  pulled: number;
  pushed: number;
  /** Cards que não existem na coleção aberta no Anki. */
  missing: number;
}

interface Pending {
  link: AnkiCardLink;
  update: AnkiCardUpdate;
}

const APP_NAMES = { anki: 'Anki', ankidroid: 'AnkiDroid' };

/** Troca o progresso de um deck com o Anki aberto neste aparelho. */
export class SyncAnkiDeck {
  constructor(private readonly deps: SyncAnkiDeps) {}

  async execute(deckId: DeckId): Promise<SyncAnkiResult> {
    const client = await this.connect();
    const links = await this.deps.unitOfWork.run(async ({ anki }) => (await anki.findCards(deckId)).filter((l) => l.cardId));
    if (links.length === 0) {
      throw new DomainError('not_linked', 'Exporte este deck e importe o arquivo no Anki antes de sincronizar.');
    }
    // A rede fica fora da unidade de trabalho.
    const remote = client.canPull ? await client.pull(links.map((l) => l.card)) : null;
    const { pending, pulled } = await this.deps.unitOfWork.run((tx) => this.merge(tx, deckId, remote));
    const accepted = pending.length > 0 ? await client.push(pending.map((p) => p.update)) : [];
    await this.confirm(client, pending, accepted);
    return { pulled, pushed: accepted.length, missing: remote ? links.length - remote.length : 0 };
  }

  private async connect(): Promise<AnkiClient> {
    const client = this.deps.ankiClient;
    if (!client) throw new DomainError('anki_unsupported', 'Este aparelho não tem um Anki para sincronizar.');
    const name = APP_NAMES[client.app];
    const access = await client.connect();
    if (access === 'denied') throw new DomainError('anki_denied', `O ${name} não autorizou o acesso do Hitaru.`);
    if (access === 'unreachable') {
      const hint = client.app === 'anki' ? 'Abra o Anki com o complemento AnkiConnect instalado.' : 'Instale e abra o AnkiDroid uma vez.';
      throw new DomainError('anki_unreachable', `Não encontrei o ${name}. ${hint}`);
    }
    return client;
  }

  /** Grava o que veio do Anki e monta o que falta mandar. `remote` null = o outro lado só recebe. */
  private async merge(tx: TransactionalRepositories, deckId: DeckId, remote: AnkiCardProgress[] | null) {
    const cards = new Map((await tx.cards.findByDeck(deckId)).map((c) => [c.id, c]));
    const logs = groupBy(await tx.reviewLogs.findByDeck(deckId), (l) => l.cardId);
    const byId = remote && new Map(remote.map((r) => [r.card.id, r]));
    const changed = { cards: [] as Card[], logs: [] as ReviewLog[], links: [] as AnkiCardLink[] };
    const pending: Pending[] = [];

    for (const link of await tx.anki.findCards(deckId)) {
      const card = link.cardId && cards.get(link.cardId);
      const other = byId ? byId.get(link.card.id) : link;
      if (!card || !other) continue;
      const own = logs.get(card.id) ?? [];
      const merged = this.withMemory(mergeProgress({ card, logs: own, link }, other, this.deps.clock.now()), card);
      const next = { ...link, card: merged.ankiCard, reviews: merged.reviews };
      changed.links.push(next);
      changed.logs.push(...merged.newLogs);
      if (merged.adopted) changed.cards.push(merged.card);
      const update = updateFor(merged, own, other.reviews);
      if (update) pending.push({ link: next, update });
    }
    await inBatches(changed.cards, (batch) => tx.cards.saveMany(batch));
    await inBatches(changed.logs, (batch) => tx.reviewLogs.appendMany(batch));
    await inBatches(changed.links, (batch) => tx.anki.saveCards(batch));
    return { pending, pulled: changed.logs.length };
  }

  /** O AnkiConnect não informa a memória FSRS: refaz a partir das respostas que chegaram. */
  private withMemory(merged: MergedProgress, before: Card): MergedProgress {
    if (!merged.adopted || merged.newLogs.length === 0 || parseCardData(merged.ankiCard.data).s !== undefined) return merged;
    const { stability, difficulty } = merged.newLogs.reduce(
      (srs, log) => this.deps.scheduler.next(srs, log.rating, log.reviewedAt),
      before.srs,
    );
    return { ...merged, card: { ...merged.card, srs: { ...merged.card.srs, stability, difficulty } } };
  }

  /** O que o Anki aceitou passa a ser conhecido pelos dois lados. */
  private async confirm(client: AnkiClient, pending: Pending[], accepted: AnkiReview[]): Promise<void> {
    const byCard = groupBy(accepted, (r) => r.cardId);
    const links = pending.flatMap(({ link, update }): AnkiCardLink[] => {
      const reviews = byCard.get(link.card.id) ?? [];
      if (reviews.length < update.reviews.length) return reviews.length ? [{ ...link, reviews: [...link.reviews, ...reviews] }] : [];
      const known = new Set(link.reviews.map((r) => r.id));
      const card = update.reschedule || !client.canPull ? update.card : link.card;
      return [{ ...link, card, reviews: [...link.reviews, ...reviews.filter((r) => !known.has(r.id))] }];
    });
    await this.deps.unitOfWork.run((tx) => inBatches(links, (batch) => tx.anki.saveCards(batch)));
  }
}

function updateFor(merged: MergedProgress, logs: ReviewLog[], remote: AnkiReview[]): AnkiCardUpdate | null {
  const { card, ankiCard, adopted } = merged;
  const reviews = reviewsFromLogs(logs, ankiCard.id, remote, card.srs);
  const changed = !adopted && changedSince(ankiCard, card.srs);
  // Aprendendo dura minutos: manda o histórico agora e o agendamento quando o card se formar.
  const reschedule = changed && card.srs.phase === 'review';
  if (reviews.length === 0 && !reschedule) return null;
  return { card: changed ? ankiFromSrs(ankiCard, card.srs) : ankiCard, reviews, reschedule };
}
