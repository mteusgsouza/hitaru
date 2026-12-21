import { startOfDay } from './clock';

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Segunda-feira (00:00) da semana de `date`. */
export function startOfWeek(date: Date): Date {
  return startOfDay(addDays(date, -((date.getDay() + 6) % 7)));
}

/** Segunda a domingo da semana de `date`. */
export function weekOf(date: Date): Date[] {
  const monday = startOfWeek(date);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** Identificador da semana: a data local da segunda-feira (AAAA-MM-DD). */
export function weekId(date: Date): string {
  const monday = startOfWeek(date);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${monday.getFullYear()}-${two(monday.getMonth() + 1)}-${two(monday.getDate())}`;
}
