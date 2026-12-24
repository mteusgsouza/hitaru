import { toDomainError } from './errors';

interface RpcResult {
  data: unknown;
  error: { message: string; code?: string } | null;
  status?: number;
}

/** O que se usa do cliente: chamar as funções de `supabase/migrations`. */
export interface RpcClient {
  rpc(name: string, args: Record<string, unknown>): PromiseLike<RpcResult>;
}

export async function callRpc(client: RpcClient, name: string, args: Record<string, unknown>): Promise<unknown> {
  const { data, error, status } = await client.rpc(name, args);
  if (error) throw toDomainError({ ...error, status });
  return data;
}
