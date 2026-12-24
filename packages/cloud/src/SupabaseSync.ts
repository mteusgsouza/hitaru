import type { SyncChange, SyncGateway, SyncPage } from '@hitaru/core';
import { callRpc, type RpcClient } from './rpc';

interface PulledRow {
  table_name: string;
  row_id: string;
  data: Record<string, unknown> | null;
  changed_at: number;
  seq: number;
}

export class SupabaseSync implements SyncGateway {
  constructor(private readonly client: RpcClient) {}

  async push(deviceId: string, changes: SyncChange[]): Promise<void> {
    await callRpc(this.client, 'push_changes', { device: deviceId, changes });
  }

  async pull(deviceId: string, after: number, limit: number): Promise<SyncPage> {
    const rows = (await callRpc(this.client, 'pull_changes', { device: deviceId, after, page_size: limit })) as PulledRow[];
    const changes = rows.map((r) => ({ table: r.table_name, id: r.row_id, changedAt: r.changed_at, data: r.data }));
    return { changes, cursor: rows.at(-1)?.seq ?? after };
  }
}
