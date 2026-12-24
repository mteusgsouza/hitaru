import type { PendingChange, ShelvedChanges, SyncChange, SyncState, SyncStore, UserId } from '@hitaru/core';
import type { SqlDatabase } from './database';
import type { SerializedDatabase } from './serializedDatabase';
import { inList, insert, listParam, upsert } from './sql';
import { SYNCED_TABLES } from './syncedTables';

type Row = Record<string, unknown>;

interface ChangeRow {
  seq: number;
  table_name: string;
  row_id: string;
  changed_at: number;
}

interface ShelfRow extends ChangeRow {
  device_id: string;
  data: string | null;
}

interface StateRow {
  account_id: string | null;
  device_id: string | null;
  cursor: number;
  last_synced_at: number | null;
  pending: number;
}

function groupBy<T>(items: T[], keyOf: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const group = groups.get(keyOf(item));
    if (group) group.push(item);
    else groups.set(keyOf(item), [item]);
  }
  return groups;
}

const rowKey = (table: string, id: string) => `${table}/${id}`;

const toPending = (change: ChangeRow, data: Row | null): PendingChange => ({
  seq: change.seq,
  table: change.table_name,
  id: change.row_id,
  changedAt: change.changed_at,
  data,
});

const deleteBySeq = (db: Pick<SqlDatabase, 'run'>, table: string, changes: PendingChange[]) =>
  db.run(`DELETE FROM ${table} WHERE ${inList('seq')}`, [JSON.stringify(changes.map((c) => c.seq))]);

/** Mudanças por enviar, na ordem em que foram feitas, com a linha como está agora. */
async function changesAfter(tx: SqlDatabase, seq: number, limit: number): Promise<PendingChange[]> {
  const changes = await tx.all<ChangeRow>('SELECT * FROM sync_changes WHERE seq > ? ORDER BY seq LIMIT ?', [seq, limit]);
  const rows = new Map<string, Row>();
  for (const [table, group] of groupBy(changes, (c) => c.table_name)) {
    const found = await tx.all<Row>(`SELECT * FROM ${table} WHERE ${inList('id')}`, [listParam(group.map((c) => c.row_id))]);
    found.forEach((row) => rows.set(rowKey(table, String(row.id)), row));
  }
  return changes.map((c) => toPending(c, rows.get(rowKey(c.table_name, c.row_id)) ?? null));
}

const SHELF_BATCH = 500;

async function copyToShelf(tx: SqlDatabase, owner: { account_id: string; device_id: string }): Promise<void> {
  let batch = await changesAfter(tx, 0, SHELF_BATCH);
  while (batch.length > 0) {
    await insert(tx, 'sync_shelf', batch.map(({ table, id, changedAt, data }) => ({
      ...owner,
      table_name: table,
      row_id: id,
      changed_at: changedAt,
      // Texto dentro do JSON do lote: a linha volta exatamente como estava.
      data: data && JSON.stringify(data),
    })));
    batch = await changesAfter(tx, batch.at(-1)!.seq, SHELF_BATCH);
  }
}

/** O sync mexe em todas as tabelas do usuário, linha a linha, sem conhecer o domínio. */
export class SqliteSyncStore implements SyncStore {
  constructor(private readonly db: SerializedDatabase) {}

  async state(): Promise<SyncState> {
    const [row] = await this.db.all<StateRow>(
      'SELECT *, (SELECT COUNT(*) FROM sync_changes) AS pending FROM sync_state',
    );
    if (!row) throw new Error('sync_state sem linha: a migração 007 não rodou.');
    return {
      accountId: row.account_id as UserId | null,
      deviceId: row.device_id,
      cursor: row.cursor,
      lastSyncedAt: row.last_synced_at === null ? null : new Date(row.last_synced_at),
      pending: row.pending,
    };
  }

  link(accountId: UserId, deviceId: string): Promise<void> {
    return this.db.transaction(async (tx) => {
      await tx.run(
        `UPDATE sync_changes SET changed_at =
         COALESCE((SELECT last_review FROM cards WHERE table_name = 'cards' AND cards.id = row_id), 0)`,
        [],
      );
      await tx.run('UPDATE sync_state SET account_id = ?, device_id = ?, cursor = 0, last_synced_at = NULL', [accountId, deviceId]);
    });
  }

  pending = (limit: number): Promise<PendingChange[]> => this.db.transaction((tx) => changesAfter(tx, 0, limit));

  confirm = (changes: PendingChange[]) => deleteBySeq(this.db, 'sync_changes', changes);

  apply(changes: SyncChange[], cursor: number): Promise<void> {
    return this.untracked(async (tx) => {
      for (const table of SYNCED_TABLES) {
        const incoming = await this.winners(tx, table, changes.filter((c) => c.table === table));
        await write(tx, table, incoming);
      }
      await tx.run('UPDATE sync_state SET cursor = ?', [cursor]);
    });
  }

  finish = (at: Date) => this.db.run('UPDATE sync_state SET last_synced_at = ?', [at.getTime()]);

  unlink(): Promise<void> {
    return this.db.transaction(async (tx) => {
      for (const table of SYNCED_TABLES) {
        await tx.run(
          `INSERT OR IGNORE INTO sync_changes (table_name, row_id, changed_at) SELECT '${table}', id, 0 FROM ${table} ORDER BY rowid`,
          [],
        );
      }
      await tx.run('UPDATE sync_state SET account_id = NULL, device_id = NULL, cursor = 0, last_synced_at = NULL', []);
    });
  }

  shelve(): Promise<void> {
    return this.untracked(async (tx) => {
      const [owner] = await tx.all<Pick<StateRow, 'account_id' | 'device_id'>>('SELECT account_id, device_id FROM sync_state');
      if (owner?.account_id && owner.device_id) await copyToShelf(tx, { account_id: owner.account_id, device_id: owner.device_id });
      for (const table of SYNCED_TABLES) await tx.run(`DELETE FROM ${table}`, []);
      await tx.run('DELETE FROM sync_changes', []);
      await tx.run('UPDATE sync_state SET account_id = NULL, device_id = NULL, cursor = 0, last_synced_at = NULL', []);
    });
  }

  async shelved(accountId: UserId, limit: number): Promise<ShelvedChanges | null> {
    const rows = await this.db.all<ShelfRow>(
      `SELECT * FROM sync_shelf WHERE account_id = ?
       AND device_id = (SELECT device_id FROM sync_shelf WHERE account_id = ? ORDER BY seq LIMIT 1) ORDER BY seq LIMIT ?`,
      [accountId, accountId, limit],
    );
    const [first] = rows;
    if (!first) return null;
    return { deviceId: first.device_id, changes: rows.map((row) => toPending(row, row.data === null ? null : (JSON.parse(row.data) as Row))) };
  }

  unshelve = (changes: PendingChange[]) => deleteBySeq(this.db, 'sync_shelf', changes);

  /** Escritas que não são do usuário: os gatilhos não as registram como mudanças a enviar. */
  private untracked(work: (tx: SqlDatabase) => Promise<void>): Promise<void> {
    return this.db.transaction(async (tx) => {
      await tx.run('UPDATE sync_state SET applying = 1', []);
      await work(tx);
      await tx.run('UPDATE sync_state SET applying = 0', []);
    });
  }

  /** Descarta o que perde para uma edição daqui ainda não enviada; nas demais, a daqui é que sai. */
  private async winners(tx: SqlDatabase, table: string, incoming: SyncChange[]): Promise<SyncChange[]> {
    if (incoming.length === 0) return [];
    const local = await tx.all<ChangeRow>(
      `SELECT * FROM sync_changes WHERE table_name = ? AND ${inList('row_id')}`,
      [table, listParam(incoming.map((c) => c.id))],
    );
    const editedAt = new Map(local.map((c) => [c.row_id, c.changed_at]));
    const winners = incoming.filter((c) => (editedAt.get(c.id) ?? -1) <= c.changedAt);
    await tx.run(`DELETE FROM sync_changes WHERE table_name = ? AND ${inList('row_id')}`, [table, listParam(winners.map((c) => c.id))]);
    return winners;
  }
}

async function write(tx: SqlDatabase, table: string, changes: SyncChange[]): Promise<void> {
  if (changes.length === 0) return;
  const deleted = changes.filter((c) => c.data === null).map((c) => c.id);
  await tx.run(`DELETE FROM ${table} WHERE ${inList('id')}`, [listParam(deleted)]);

  // Só colunas que existem aqui: outra versão do app pode ter mais (ou menos).
  const columns = await tx.all<{ name: string }>(`SELECT name FROM pragma_table_info('${table}')`);
  const rows = changes.flatMap(({ id, data }) =>
    data ? [Object.fromEntries(columns.flatMap(({ name }) => (name in data ? [[name, name === 'id' ? id : data[name]]] : [])))] : [],
  );
  for (const group of groupBy(rows, (row) => Object.keys(row).join()).values()) await upsert(tx, table, group);
}
