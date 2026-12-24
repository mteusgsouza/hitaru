import type { UserId } from '../shared/ids';
import type { PendingChange, ShelvedChanges, SyncChange, SyncState, SyncStore } from '../sync/ports';
import { keyOf } from './fakeCloud';

const NOT_LINKED = { accountId: null, deviceId: null, cursor: 0, lastSyncedAt: null };

/** Linhas soltas, sem ligação com os repositórios em memória. */
export class InMemorySyncStore implements SyncStore {
  readonly rows = new Map<string, SyncChange>();
  private readonly changed = new Map<string, PendingChange>();
  private shelves: (ShelvedChanges & { accountId: UserId })[] = [];
  private link_: Omit<SyncState, 'pending'> = NOT_LINKED;
  private seq = 0;

  /** Uma edição feita no aparelho. */
  edit(change: SyncChange) {
    this.rows.set(keyOf(change), change);
    this.changed.set(keyOf(change), { ...change, seq: ++this.seq });
  }

  state = async (): Promise<SyncState> => ({ ...this.link_, pending: this.changed.size });

  link = async (accountId: UserId, deviceId: string) => {
    this.link_ = { ...NOT_LINKED, accountId, deviceId };
    this.changed.forEach((change, key) => this.changed.set(key, { ...change, changedAt: 0 }));
  };

  pending = async (limit: number) => [...this.changed.values()].slice(0, limit);

  confirm = async (changes: PendingChange[]) =>
    changes.forEach((c) => this.changed.get(keyOf(c))?.seq === c.seq && this.changed.delete(keyOf(c)));

  apply = async (changes: SyncChange[], cursor: number) => {
    for (const change of changes) {
      if ((this.changed.get(keyOf(change))?.changedAt ?? -1) > change.changedAt) continue;
      this.changed.delete(keyOf(change));
      this.rows.set(keyOf(change), change);
    }
    this.link_ = { ...this.link_, cursor };
  };

  finish = async (at: Date) => void (this.link_ = { ...this.link_, lastSyncedAt: at });

  unlink = async () => {
    this.link_ = NOT_LINKED;
    this.rows.forEach((row) => this.edit({ ...row, changedAt: 0 }));
  };

  shelve = async () => {
    const { accountId, deviceId } = this.link_;
    if (accountId && deviceId && this.changed.size > 0) {
      this.shelves.push({ accountId, deviceId, changes: [...this.changed.values()] });
    }
    this.rows.clear();
    this.changed.clear();
    this.link_ = NOT_LINKED;
  };

  shelved = async (accountId: UserId, limit: number) => {
    const shelf = this.shelves.find((s) => s.accountId === accountId);
    return shelf ? { deviceId: shelf.deviceId, changes: shelf.changes.slice(0, limit) } : null;
  };

  unshelve = async (sent: PendingChange[]) => {
    const seqs = new Set(sent.map((c) => c.seq));
    this.shelves = this.shelves
      .map((shelf) => ({ ...shelf, changes: shelf.changes.filter((c) => !seqs.has(c.seq)) }))
      .filter((shelf) => shelf.changes.length > 0);
  };
}
