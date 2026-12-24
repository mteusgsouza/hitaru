/** Protocolo antigo (versão 6) do AnkiConnect: funciona tanto nas versões velhas quanto nas novas. */
const VERSION = 6;

interface Reply {
  result: unknown;
  error: string | null;
}

export type Fetch = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{
  json(): Promise<unknown>;
}>;

export interface AnkiAction {
  action: string;
  params?: Record<string, unknown>;
}

export class AnkiConnectApi {
  constructor(
    private readonly fetch: Fetch,
    private readonly url: string,
  ) {}

  async call<T>(action: string, params: Record<string, unknown> = {}): Promise<T> {
    const response = await this.fetch(this.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, version: VERSION, params }),
    });
    return unwrap<T>((await response.json()) as Reply);
  }

  /** Várias ações num pedido só. Um erro em qualquer uma interrompe. */
  async many<T>(actions: AnkiAction[]): Promise<T[]> {
    if (actions.length === 0) return [];
    const replies = await this.call<unknown[]>('multi', { actions: actions.map((a) => ({ ...a, version: VERSION })) });
    return replies.map((r) => (isReply(r) ? unwrap<T>(r) : (r as T)));
  }
}

const isReply = (value: unknown): value is Reply =>
  typeof value === 'object' && value !== null && 'result' in value && 'error' in value;

function unwrap<T>({ result, error }: Reply): T {
  if (error) throw new Error(`O Anki recusou o pedido: ${error}`);
  return result as T;
}
