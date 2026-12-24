import type { AuthBrowser } from '@hitaru/cloud';
import * as Crypto from 'expo-crypto';
import { openAuthSessionAsync } from 'expo-web-browser';

const REDIRECT_TO = 'hitaru://account';

/** O PKCE do supabase-js usa a API de criptografia da web; sem ela, o segredo sairia fraco e aberto na URL. */
function ensureWebCrypto() {
  if (globalThis.crypto?.subtle) return;
  const digest = (_: string, data: BufferSource) => Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data);
  Object.defineProperty(globalThis, 'crypto', {
    configurable: true,
    value: { getRandomValues: Crypto.getRandomValues, randomUUID: Crypto.randomUUID, subtle: { digest } },
  });
}

/** Android e iOS: a página abre sobre o app e volta pelo endereço `hitaru://`. */
export const authBrowser: AuthBrowser = {
  get redirectTo() {
    // Lido no começo de cada login, antes de o segredo ser criado.
    ensureWebCrypto();
    return REDIRECT_TO;
  },
  open: async (url) => {
    const result = await openAuthSessionAsync(url, REDIRECT_TO);
    return result.type === 'success' ? result.url : null;
  },
  returned: () => null,
};
