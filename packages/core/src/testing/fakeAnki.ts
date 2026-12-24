import type { AnkiCard, AnkiPackage, AnkiReview } from '../anki/AnkiPackage';
import type { AnkiAccess, AnkiCardProgress, AnkiCardUpdate, AnkiClient, AnkiPackageCodec, FileExchange, PickedFile } from '../anki/ports';

/** O "arquivo" é o próprio pacote em JSON. */
export class FakeAnkiCodec implements AnkiPackageCodec {
  read = async (bytes: Uint8Array) =>
    JSON.parse(String.fromCharCode(...bytes).replace(/~(\w+);/g, (_, c: string) => String.fromCharCode(parseInt(c, 16)))) as AnkiPackage;
  write = async (pkg: AnkiPackage) => {
    const ascii = JSON.stringify(pkg).replace(/[^ -}]/g, (c) => `~${c.charCodeAt(0).toString(16)};`);
    return Uint8Array.from(ascii, (c) => c.charCodeAt(0));
  };
}

export class FakeFiles implements FileExchange {
  next: PickedFile | null = null;
  readonly delivered: PickedFile[] = [];
  pick = async () => this.next;
  deliver = async (file: PickedFile) => void this.delivered.push(file);
}

/** Um Anki aberto, com os cards que o teste puser nele. */
export class FakeAnkiClient implements AnkiClient {
  readonly app = 'anki';
  canPull = true;
  access: AnkiAccess = 'ready';
  readonly collection = new Map<number, AnkiCardProgress>();
  connect = async () => this.access;
  pull = async (cards: AnkiCard[]) => cards.flatMap((c) => this.collection.get(c.id) ?? []);
  push = async (updates: AnkiCardUpdate[]): Promise<AnkiReview[]> =>
    updates.flatMap(({ card, reviews, reschedule }) => {
      const current = this.collection.get(card.id);
      if (!current) return [];
      this.collection.set(card.id, { card: reschedule ? card : current.card, reviews: [...current.reviews, ...reviews] });
      return reviews;
    });
}
