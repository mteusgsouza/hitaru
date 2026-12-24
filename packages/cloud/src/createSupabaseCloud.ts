import type { CatalogGateway, Cloud } from '@hitaru/core';
import { createClient } from '@supabase/supabase-js';
import { SupabaseAuth } from './SupabaseAuth';
import { SupabaseCatalog } from './SupabaseCatalog';
import { SupabaseSync } from './SupabaseSync';

/** Onde a sessão fica guardada entre aberturas do app. */
export interface SessionStorage {
  getItem(key: string): Promise<string | null> | string | null;
  setItem(key: string, value: string): Promise<void> | void;
  removeItem(key: string): Promise<void> | void;
}

export interface SupabaseConfig {
  url: string;
  /** A chave pública (publishable/anon): quem protege os dados são as regras do banco. */
  publishableKey: string;
  storage: SessionStorage;
}

export type SupabaseCloud = Cloud & { catalog: CatalogGateway };

export function createSupabaseCloud({ url, publishableKey, storage }: SupabaseConfig): SupabaseCloud {
  const client = createClient(url, publishableKey, {
    auth: {
      storage,
      persistSession: true,
      // A sessão é renovada quando usada; um temporizador só gastaria bateria.
      autoRefreshToken: false,
      // Um link não pode trocar a conta do aparelho: o progresso iria para a conta de quem o mandou.
      detectSessionInUrl: false,
    },
  });
  return { auth: new SupabaseAuth(client.auth, client), sync: new SupabaseSync(client), catalog: new SupabaseCatalog(client) };
}
