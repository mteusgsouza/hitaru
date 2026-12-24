import { formatInterval } from '@/shared/format';

export function syncedAtText(at: Date | null, now: Date): string {
  if (!at) return 'Ainda não sincronizado';
  if (now.getTime() - at.getTime() < 60_000) return 'Sincronizado agora há pouco';
  return `Sincronizado há ${formatInterval(at, now)}`;
}
