import { createSupabaseCloud, type SupabaseCloud } from '@hitaru/cloud';
import { sessionStorage } from './sessionStorage';

/** null = build sem servidor configurado (veja `.env.example`): o app funciona inteiro, só com os decks que vêm nele e sem contas. */
export function createCloud(): SupabaseCloud | null {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return createSupabaseCloud({ url, publishableKey, storage: sessionStorage });
}
