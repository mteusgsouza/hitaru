import type { CardTemplate } from '../cards/Card';
import type { Note } from '../cards/Note';
import type { Deck, DeckCategory } from '../decks/Deck';
import type { DeckId } from '../shared/ids';

/** Resumo exibido na tela Explorar. */
export interface CatalogDeckSummary {
  id: DeckId;
  title: string;
  description: string;
  category: DeckCategory;
  official: boolean;
  authorName: string | null;
  cardCount: number;
  version: number;
}

/** Conteúdo completo de um deck, para baixar ou publicar. */
export interface DeckPackage {
  deck: Deck;
  notes: Note[];
  templates: CardTemplate[];
  /** Quem publicou; ausente nos decks oficiais. */
  authorName?: string | null;
}

export interface CatalogQuery {
  text?: string;
  category?: DeckCategory;
  /** Etiqueta exata, ex.: "n5". */
  tag?: string;
  officialOnly?: boolean;
  /** De onde continuar: o `next` da página anterior. */
  offset?: number;
}

export interface CatalogPage {
  decks: CatalogDeckSummary[];
  /** false = o servidor não respondeu: faltam os decks da comunidade. */
  complete: boolean;
  /** Onde começa a próxima página; null = acabou. */
  next: number | null;
}

export const REPORT_REASONS = ['copyright', 'offensive', 'incorrect', 'spam'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface DeckReport {
  deckId: DeckId;
  reason: ReportReason;
  details: string;
}

/** O que basta para explorar e baixar. */
export interface CatalogReader {
  search(query: CatalogQuery): Promise<CatalogPage>;
  download(id: DeckId): Promise<DeckPackage>;
  /** null = não está (mais) no catálogo. */
  latestVersion(id: DeckId): Promise<number | null>;
}

/** Porta para o catálogo (decks oficiais e da comunidade). Publicar e denunciar exigem conta. */
export interface CatalogGateway extends CatalogReader {
  /** Devolve a versão publicada: quem conta é o servidor. */
  publish(pkg: DeckPackage, authorName: string): Promise<number>;
  /** Tira o deck do catálogo; quem já o adicionou continua com ele. */
  unpublish(id: DeckId): Promise<void>;
  report(report: DeckReport): Promise<void>;
  /** O nome com que a conta publica; null = ainda não publicou. */
  authorName(): Promise<string | null>;
}
