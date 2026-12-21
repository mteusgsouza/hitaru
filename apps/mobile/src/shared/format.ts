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

/** Intervalo até o próximo vencimento, curto como nos botões do Anki. */
export function formatInterval(from: Date, to: Date): string {
  const minutes = Math.round((to.getTime() - from.getTime()) / MINUTE);
  if (minutes < 1) return '< 1 min';
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.round(hours / 24);
  if (days < 30) return days === 1 ? '1 dia' : `${days} dias`;
  if (days < 365) return `${Math.round(days / 30)} m`;
  return `${(days / 365).toFixed(1).replace('.', ',')} a`;
}

export const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
