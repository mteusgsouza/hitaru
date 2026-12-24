import type { Card, CardId, CardRepository, CardTemplate, DeckId } from '@hitaru/core';
import type { SqlDatabase, SqlValue } from '../database';
import { cardFromRow, cardToRow, type CardRow } from '../mappers/card';
import { deleteByIds, inList, listParam, upsert } from '../sql';

interface StudyableQuery {
  condition: string;
  params: SqlValue[];
  orderBy: string;
  template?: CardTemplate;
}

export class SqliteCardRepository implements CardRepository {
  constructor(private readonly db: SqlDatabase) {}

  async findById(id: CardId): Promise<Card | null> {
    const [card] = await this.select('id = ?', [id]);
    return card ?? null;
  }

  findByDeck = (deckId: DeckId) => this.select('deck_id = ?', [deckId]);

  findDue = (deckIds: DeckId[], now: Date, limit: number, template?: CardTemplate) =>
    this.studyable(deckIds, limit, {
      condition: "phase <> 'new' AND due <= ?",
      params: [now.getTime()],
      orderBy: 'due, rowid',
      template,
    });

  findNew = (deckIds: DeckId[], limit: number, template?: CardTemplate) =>
    this.studyable(deckIds, limit, { condition: "phase = 'new'", params: [], orderBy: 'rowid', template });

  saveMany = (cards: Card[]) => upsert(this.db, 'cards', cards.map(cardToRow));

  deleteMany = (ids: CardId[]) => deleteByIds(this.db, 'cards', ids);

  /** Cards não suspensos dos decks (e do modo, se informado). */
  private studyable(deckIds: DeckId[], limit: number, { condition, params, orderBy, template }: StudyableQuery) {
    const filters = [inList('deck_id'), 'suspended = 0', condition];
    const values = [listParam(deckIds), ...params];
    if (template) {
      filters.push('template = ?');
      values.push(template);
    }
    return this.select(filters.join(' AND '), values, orderBy, limit);
  }

  private async select(where: string, params: SqlValue[], orderBy = 'rowid', limit = -1): Promise<Card[]> {
    const sql = `SELECT * FROM cards WHERE ${where} ORDER BY ${orderBy} LIMIT ?`;
    const rows = await this.db.all<CardRow>(sql, [...params, limit]);
    return rows.map(cardFromRow);
  }
}
