import { afterEach, describe, expect, it, vi } from 'vitest';
import { createClient } from '@supabase/supabase-js';
import { createSupabaseCloud, sessionKey, type SessionStorage } from './createSupabaseCloud';
import type { AuthBrowser } from './SupabaseSocialLogin';

const user = { id: 'u1', email: 'ana@exemplo.com', app_metadata: { providers: ['google'] } };
const redirectTo = 'hitaru://account';
const later = Math.floor(Date.now() / 1000) + 3600;
const jwt = ['{"alg":"HS256"}', JSON.stringify({ sub: 'u1', exp: later }), 'x'].map((p) => Buffer.from(p).toString('base64url')).join('.');
const session = { access_token: jwt, refresh_token: 'r', token_type: 'bearer', expires_in: 3600, expires_at: later, user };

/** O supabase-js de verdade contra um servidor de mentira. */
function setup(back: (opened: URL) => string | null, exchange: Response | null = null) {
  const saved = new Map<string, string>();
  const storage: SessionStorage = {
    getItem: (k) => saved.get(k) ?? null,
    setItem: (k, v) => void saved.set(k, v),
    removeItem: (k) => void saved.delete(k),
  };
  const bodies: Record<string, string>[] = [];
  vi.stubGlobal('fetch', async (url: string | URL, init?: RequestInit) => {
    if (String(url).includes('grant_type=pkce')) {
      bodies.push(JSON.parse(String(init?.body)) as Record<string, string>);
      return exchange ?? Response.json(session);
    }
    return Response.json(user);
  });
  let opened: URL | null = null;
  const browser: AuthBrowser = {
    redirectTo,
    open: async (url) => back((opened = new URL(url))),
    returned: () => null,
  };
  const social = { providers: ['google' as const], browser };
  const cloud = createSupabaseCloud({ url: 'https://exemplo.supabase.co', publishableKey: 'k', storage, social });
  return { cloud, saved, bodies, opened: () => opened!, browser, storage };
}

afterEach(() => vi.unstubAllGlobals());

describe('login pelo navegador', () => {
  it('prova quem é com PKCE e só entra na conta depois', async () => {
    const { cloud, bodies, opened, saved } = setup(() => `${redirectTo}?code=abc`);
    expect(await cloud.social!.start('google')).toEqual({ id: 'u1', email: user.email, passwordless: true });
    const asked = opened().searchParams;
    expect([asked.get('provider'), asked.get('redirect_to'), asked.get('code_challenge_method')]).toEqual(['google', redirectTo, 's256']);
    expect(bodies[0]).toMatchObject({ auth_code: 'abc', code_verifier: expect.stringMatching(/.{43,}/) });
    expect(await cloud.auth.current()).toBeNull();
    expect([...saved.keys()]).toEqual([]);

    await cloud.social!.enter();
    expect(await cloud.auth.current()).toMatchObject({ id: 'u1', passwordless: true });
  });

  it('na web, termina com o endereço de volta depois de o app reabrir', async () => {
    const first = setup(() => null);
    expect(await first.cloud.social!.start('google')).toBeNull();
    const browser = { ...first.browser, returned: () => 'https://hitaru.exemplo/account?code=abc' };
    const reopened = createSupabaseCloud({
      url: 'https://exemplo.supabase.co', publishableKey: 'k', storage: first.storage, social: { providers: ['google'], browser },
    });
    expect(await reopened.social!.resume()).toMatchObject({ email: user.email });
    expect(first.bodies[0]?.code_verifier).toBeTruthy();
  });

  it('desistir não é erro; falha do serviço e código recusado são', async () => {
    expect(await setup(() => `${redirectTo}?error=access_denied`).cloud.social!.start('google')).toBeNull();
    const failed = setup(() => `${redirectTo}#error=server_error&error_code=500`);
    await expect(failed.cloud.social!.start('google')).rejects.toMatchObject({ code: 'social_failed' });
    const refused = setup(() => `${redirectTo}?code=velho`, Response.json({ code: 'flow_state_expired', msg: 'x' }, { status: 403 }));
    await expect(refused.cloud.social!.start('google')).rejects.toMatchObject({ code: 'social_failed' });
    await expect(refused.cloud.social!.enter()).rejects.toMatchObject({ code: 'signed_out' });
  });

  it('sem serviços configurados, só há contas por e-mail', () => {
    const { storage, browser } = setup(() => null);
    const cloud = createSupabaseCloud({ url: 'https://x.supabase.co', publishableKey: 'k', storage, social: { providers: [], browser } });
    expect(cloud.social).toBeNull();
  });
});

it('reconhece a sessão guardada sem usar a rede, com o mesmo nome que o supabase-js dá', async () => {
  const { cloud, storage } = setup(() => null);
  const url = 'https://exemplo.supabase.co';
  expect((createClient(url, 'k').auth as unknown as { storageKey: string }).storageKey).toBe(sessionKey(url));
  expect(await cloud.auth.hasSession()).toBe(false);
  await storage.setItem(sessionKey(url), JSON.stringify({ ...session, expires_at: 1 }));
  vi.stubGlobal('fetch', () => Promise.reject(new Error('sem rede')));
  expect(await cloud.auth.hasSession()).toBe(true);
});
