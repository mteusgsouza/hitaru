import { createSupabaseCloud, type SupabaseCloud } from '@hitaru/cloud';
import { SOCIAL_PROVIDERS, type SocialProvider } from '@hitaru/core';
import { authBrowser } from './authBrowser';
import { isDesktop } from './isDesktop';
import { sessionStorage } from './sessionStorage';

/** Só os serviços já configurados no Supabase. No desktop o Google recusa a janela do app: lá, só e-mail. */
export function socialProviders(enabled: string | undefined = process.env.EXPO_PUBLIC_SOCIAL_LOGIN): SocialProvider[] {
  if (isDesktop()) return [];
  const names = (enabled ?? '').split(',').map((name) => name.trim().toLowerCase());
  return SOCIAL_PROVIDERS.filter((provider) => names.includes(provider));
}

/** null = build sem servidor configurado (veja `.env.example`): só com os decks que vêm no app e sem contas. Só serve onde `guestAccess` permite. */
export function createCloud(): SupabaseCloud | null {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  const social = { providers: socialProviders(), browser: authBrowser };
  return createSupabaseCloud({ url, publishableKey, storage: sessionStorage, social });
}
