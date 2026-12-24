import type { CardTemplate } from '../cards/Card';
import type { NoteRepository } from '../cards/CardRepository';
import type { Note } from '../cards/Note';
import type { CatalogReader } from '../catalog/CatalogGateway';
import type { Deck } from '../decks/Deck';
import type { DeckRepository } from '../decks/DeckRepository';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { modesFor } from '../exercises/studyModes';
import type { DeckOverview } from '../progress/DeckOverview';
import type { DeckId } from '../shared/ids';
import type { GetDeckOverviews } from './GetDeckOverviews';
import { GetStudySettings, type StudySettingsDeps } from './StudySettings';

export interface DeckDetail {
  deck: Deck;
  noteCount: number;
  /** Modos em uso no deck adicionado ou, antes disso, os sugeridos pelo catálogo. */
  templates: CardTemplate[];
  /** Todos os modos que o conteúdo permite. */
  available: CardTemplate[];
  preview: string[];
  /** O limite de cards novos por dia do usuário, que vale também para este deck. */
  newPerDay: number;
  /** null = ainda não está no dispositivo. */
  overview: DeckOverview | null;
  /** Autor de um deck da comunidade, enquanto ele está só no catálogo. */
  authorName: string | null;
}

const PREVIEW_SIZE = 5;
const previewOf = (notes: Note[]) => notes.slice(0, PREVIEW_SIZE).map((n) => n.fields.expression);

/** Detalhe de um deck, adicionado ou ainda só no catálogo. */
export class GetDeckDetail {
  constructor(
    private readonly deps: StudySettingsDeps & {
      decks: DeckRepository;
      notes: NoteRepository;
      catalog: CatalogReader;
      handwriting: HandwritingLibrary;
      overviews: GetDeckOverviews;
    },
  ) {}

  async execute(deckId: DeckId): Promise<DeckDetail> {
    const settings = await new GetStudySettings(this.deps).execute();
    const deck = await this.deps.decks.findById(deckId);
    if (!deck) return { ...(await this.fromCatalog(deckId)), ...settings };

    const notes = await this.deps.notes.findByDeck(deckId);
    const overview = await this.deps.overviews.overview(deck, settings);
    return { deck, ...this.contentOf(notes), ...settings, templates: overview.templates, overview, authorName: null };
  }

  private async fromCatalog(deckId: DeckId): Promise<Omit<DeckDetail, 'newPerDay'>> {
    const { deck, notes, templates, authorName = null } = await this.deps.catalog.download(deckId);
    return { deck, ...this.contentOf(notes), templates, overview: null, authorName };
  }

  private contentOf(notes: Note[]) {
    return { noteCount: notes.length, available: modesFor(notes, this.deps.handwriting), preview: previewOf(notes) };
  }
}
