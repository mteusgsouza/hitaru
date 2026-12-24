import type { CatalogGateway, Cloud, SocialProvider } from '@hitaru/core';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { SupabaseAuth } from './SupabaseAuth';
import { SupabaseCatalog } from './SupabaseCatalog';
import { SupabaseSocialLogin, type AuthBrowser } from './SupabaseSocialLogin';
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
  /** Ausente = só contas por e-mail. */
  social?: { providers: SocialProvider[]; browser: AuthBrowser };
}

export type SupabaseCloud = Cloud & { catalog: CatalogGateway };

const SOCIAL_KEY = 'hitaru-social';

/** Guarda só o segredo do PKCE, que precisa sobreviver à ida ao navegador; a sessão fica na memória. */
function verifierStorage(storage: SessionStorage): SessionStorage {
  const memory = new Map<string, string>();
  const isVerifier = (key: string) => key === `${SOCIAL_KEY}-code-verifier`;
  return {
    getItem: (key) => (isVerifier(key) ? storage.getItem(key) : memory.get(key) ?? null),
    setItem: (key, value) => (isVerifier(key) ? storage.setItem(key, value) : void memory.set(key, value)),
    removeItem: (key) => (isVerifier(key) ? storage.removeItem(key) : void memory.delete(key)),
  };
}

function createSocial({ url, publishableKey, storage, social }: SupabaseConfig, main: SupabaseClient) {
  if (!social || social.providers.length === 0) return null;
  const { auth } = createClient(url, publishableKey, {
    auth: {
      storage: verifierStorage(storage),
      storageKey: SOCIAL_KEY,
      flowType: 'pkce',
      persistSession: true,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  return new SupabaseSocialLogin(social.providers, auth, main.auth, social.browser);
}

/** O mesmo nome que o supabase-js daria: mudar aqui tiraria todo mundo da conta. */
export const sessionKey = (url: string) => `sb-${new URL(url).hostname.split('.')[0]}-auth-token`;

export function createSupabaseCloud(config: SupabaseConfig): SupabaseCloud {
  const { url, publishableKey, storage } = config;
  const storageKey = sessionKey(url);
  const hasSession = async () => Boolean(await storage.getItem(storageKey));
  const client = createClient(url, publishableKey, {
    auth: {
      storage,
      storageKey,
      persistSession: true,
      // A sessão é renovada quando usada; um temporizador só gastaria bateria.
      autoRefreshToken: false,
      // Um link não pode trocar a conta do aparelho: o progresso iria para a conta de quem o mandou.
      detectSessionInUrl: false,
    },
  });
  return {
    auth: new SupabaseAuth(client.auth, client, hasSession),
    social: createSocial(config, client),
    sync: new SupabaseSync(client),
    catalog: new SupabaseCatalog(client),
  };
}
