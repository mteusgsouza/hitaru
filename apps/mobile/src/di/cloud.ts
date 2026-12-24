import { createSupabaseCloud } from '@hitaru/cloud';
import type { Cloud } from '@hitaru/core';
import { sessionStorage } from './sessionStorage';

/** null = build sem servidor configurado (veja `.env.example`): o app funciona inteiro, sem contas. */
export function createCloud(): Cloud | null {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) return null;
  return createSupabaseCloud({ url, publishableKey, storage: sessionStorage });
}
