/** O dia do Anki vira às 4h. */
const ROLLOVER_HOURS = 4;
const DAY_MS = 86_400_000;

/** Número do dia (desde 1970, no fuso do aparelho) a que o instante pertence. */
export function ankiDay(date: Date): number {
  const shifted = new Date(date);
  shifted.setHours(shifted.getHours() - ROLLOVER_HOURS);
  return Date.UTC(shifted.getFullYear(), shifted.getMonth(), shifted.getDate()) / DAY_MS;
}

/** Começo do dia do Anki. */
export function dateOfAnkiDay(day: number): Date {
  const utc = new Date(day * DAY_MS);
  return new Date(utc.getUTCFullYear(), utc.getUTCMonth(), utc.getUTCDate(), ROLLOVER_HOURS);
}

export const toSeconds = (date: Date) => Math.floor(date.getTime() / 1000);
