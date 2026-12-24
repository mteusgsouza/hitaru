import type { Card } from '../cards/Card';
import type { Note, NoteFields } from '../cards/Note';
import { SENTENCE_FIELDS } from '../exercises/buildSentence';
import type { HandwritingLibrary } from '../exercises/HandwritingLibrary';
import { supportsMode } from '../exercises/studyModes';
import { templatesOf } from '../progress/DeckOverview';
import type { Clock } from '../shared/clock';
import { DomainError, NotFoundError } from '../shared/errors';
import type { DeckId, IdGenerator, NoteId, UserId } from '../shared/ids';
import type { TransactionalRepositories, UnitOfWork } from '../shared/UnitOfWork';
import { buildCards } from './buildCards';
import { findOwnDeck, templatesForNewNotes } from './ownDeck';

export interface SaveNoteInput {
  /** Informado ao editar um item existente. */
  id?: NoteId;
  deckId: DeckId;
  userId: UserId;
  expression: string;
  reading: string;
  meaning: string;
  /** A frase em peças separadas por "|", para o modo Montar. Sem valor: mantém. */
  segments?: string;
}

export interface SaveNoteDeps {
  unitOfWork: UnitOfWork;
  handwriting: HandwritingLibrary;
  ids: IdGenerator;
  clock: Clock;
}

const EMPTY: NoteFields = { expression: '', reading: '', meaning: '', extra: {} };

const compact = (text: string) => text.replace(/[\s|。！？!?]/g, '');

/** Mudar as peças invalida as outras respostas e as peças que sobram, feitas para a frase antiga. */
function withSegments(extra: Record<string, string>, segments: string | undefined): Record<string, string> {
  const clean = segments?.split('|').map((s) => s.trim()).filter(Boolean).join('|');
  if (clean === undefined || clean === (extra[SENTENCE_FIELDS.segments] ?? '')) return extra;
  const mine = new Set<string>(Object.values(SENTENCE_FIELDS));
  const rest = Object.fromEntries(Object.entries(extra).filter(([name]) => !mine.has(name)));
  return clean ? { ...rest, [SENTENCE_FIELDS.segments]: clean } : rest;
}

function fieldsOf(before: NoteFields, input: SaveNoteInput): NoteFields {
  const [expression, reading, meaning] = [input.expression.trim(), input.reading.trim(), input.meaning.trim()];
  if (!expression) throw new DomainError('expression_required', 'Escreva a palavra ou frase em japonês.');
  if (!meaning) throw new DomainError('meaning_required', 'Escreva o significado.');
  const extra = withSegments(before.extra, input.segments);
  const segments = extra[SENTENCE_FIELDS.segments];
  if (extra !== before.extra && segments) {
    if (!segments.includes('|')) throw new DomainError('invalid_segments', 'Separe a frase em pelo menos duas peças com "|".');
    if (compact(segments) !== compact(expression)) {
      throw new DomainError('invalid_segments', 'As peças juntas precisam formar a mesma frase do card.');
    }
  }
  return { expression, reading, meaning, extra };
}

/** Cria ou edita um item num deck do usuário, com um card por modo que o deck usa. */
export class SaveNote {
  constructor(private readonly deps: SaveNoteDeps) {}

  execute(input: SaveNoteInput): Promise<Note> {
    return this.deps.unitOfWork.run(async (tx) => {
      const deck = await findOwnDeck(tx.decks, input.deckId, input.userId);
      const before = input.id ? await this.find(tx, input.id, deck.id) : this.blank(deck.id);
      const note: Note = { ...before, fields: fieldsOf(before.fields, input) };
      const cards = await tx.cards.findByDeck(deck.id);
      await tx.notes.saveMany([note]);
      await tx.cards.saveMany(this.cardsFor(note, before, cards));
      await tx.decks.save({ ...deck, updatedAt: this.deps.clock.now() });
      return note;
    });
  }

  /**
   * Os cards que faltam para a nota e os que mudam. Um modo que o novo conteúdo não aceita fica
   * suspenso, em vez de apagado: o progresso volta se o conteúdo voltar a servir.
   */
  private cardsFor(note: Note, before: Note, deckCards: Card[]): Card[] {
    const { handwriting, clock } = this.deps;
    const own = deckCards.filter((c) => c.noteId === note.id);
    const toggled = own.flatMap((card): Card[] => {
      const [had, has] = [before, note].map((n) => supportsMode(n, card.template, handwriting));
      return had === has ? [] : [{ ...card, suspended: !has }];
    });
    const covered = new Set(own.map((c) => c.template));
    const missing = templatesForNewNotes(templatesOf(deckCards)).filter((t) => !covered.has(t));
    return [...toggled, ...buildCards([note], missing, handwriting, clock.now())];
  }

  private async find(tx: TransactionalRepositories, id: NoteId, deckId: DeckId): Promise<Note> {
    const note = await tx.notes.findById(id);
    if (!note || note.deckId !== deckId) throw new NotFoundError('Card', id);
    return note;
  }

  private blank(deckId: DeckId): Note {
    return { id: this.deps.ids.next() as NoteId, deckId, guid: this.deps.ids.next(), fields: EMPTY, tags: [] };
  }
}
