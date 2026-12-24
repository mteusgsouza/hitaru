import type { SyncChange, SyncGateway, SyncPage } from '@hitaru/core';
import { toDomainError } from './errors';

interface PulledRow {
  table_name: string;
  row_id: string;
  data: Record<string, unknown> | null;
  changed_at: number;
  seq: number;
}

interface RpcResult {
  data: unknown;
  error: { message: string; code?: string } | null;
  status?: number;
}

/** O que se usa do cliente: chamar as funções de `supabase/migrations`. */
export interface RpcClient {
  rpc(name: string, args: Record<string, unknown>): PromiseLike<RpcResult>;
}

export class SupabaseSync implements SyncGateway {
  constructor(private readonly client: RpcClient) {}

  async push(deviceId: string, changes: SyncChange[]): Promise<void> {
    await this.call('push_changes', { device: deviceId, changes });
  }

  async pull(deviceId: string, after: number, limit: number): Promise<SyncPage> {
    const rows = (await this.call('pull_changes', { device: deviceId, after, page_size: limit })) as PulledRow[];
    const changes = rows.map((r) => ({ table: r.table_name, id: r.row_id, changedAt: r.changed_at, data: r.data }));
    return { changes, cursor: rows.at(-1)?.seq ?? after };
  }

  private async call(name: string, args: Record<string, unknown>): Promise<unknown> {
    const { data, error, status } = await this.client.rpc(name, args);
    if (error) throw toDomainError({ ...error, status });
    return data;
  }
}
