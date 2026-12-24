const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const MONTHS = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

export const formatDay = (d: Date) => `${WEEKDAYS[d.getDay()]}, ${d.getDate()} de ${MONTHS[d.getMonth()]}`;

export function greeting(d: Date): string {
  const hour = d.getHours();
  if (hour >= 5 && hour < 11) return 'おはよう！';
  if (hour >= 11 && hour < 18) return 'こんにちは！';
  return 'こんばんは！';
}

const MINUTE = 60_000;

/** Intervalo até o próximo vencimento. Meses e anos por extenso: "m" se confundiria com minutos. */
export function formatInterval(from: Date, to: Date): string {
  const minutes = Math.round((to.getTime() - from.getTime()) / MINUTE);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 30) return days === 1 ? '1 dia' : `${days} dias`;
  if (days < 365) return plural(Math.round(days / 30), 'mês', 'meses');
  const years = Math.round((days / 365) * 10) / 10;
  return `${String(years).replace('.', ',')} ${years < 2 ? 'ano' : 'anos'}`;
}

export const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "1.560". */
export const formatCount = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '.');

export const monthName = (d: Date) => MONTHS[d.getMonth()] ?? '';

/** "mar 2026". */
export const formatMonthYear = (d: Date) => `${(MONTHS[d.getMonth()] ?? '').slice(0, 3)} ${d.getFullYear()}`;

export const monthShort = (d: Date) => (MONTHS[d.getMonth()] ?? '').slice(0, 3);

/** Número com no máximo uma casa decimal, truncado: 3,54 → "3,5". */
export const decimal = (n: number) => String(Math.floor(n * 10) / 10).replace('.', ',');

/** Cronômetro "12:05", arredondado para cima: só mostra 0:00 quando acabou. */
export function formatClock(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
