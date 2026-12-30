import { halfWidth } from '@hitaru/core';

/** Tamanho de "04/07/2027". */
export const DAY_LENGTH = 10;

const WHOLE_SHAPE = /^\d{0,2}\/\d{0,2}\/\d{0,4}$/;

/**
 * Formata uma data enquanto a pessoa digita: "0407" vira "04/07/" e "4/" vira "04/". Ao apagar ou corrigir no meio
 * o texto fica como está, senão as barras voltariam a cada tecla.
 */
export function maskDay(typed: string, before: string): string {
  const text = halfWidth(typed).replace(/[.\-\s]/g, '/').replace(/[^\d/]/g, '');
  if (text.length < before.length) return text;
  // Uma barra depois de um algarismo só: o dia ou o mês acabou ali.
  const closed = text
    .replace(/^(\d)\/$/, (_, day: string) => `0${day}/`)
    .replace(/^(\d{2}\/)(\d)\/$/, (_, day: string, month: string) => `${day}0${month}/`);
  if (WHOLE_SHAPE.test(closed)) return closed;
  const digits = closed.replace(/\D/g, '');
  const [day, month, year] = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4, 8)];
  return `${day}${day.length === 2 ? '/' : ''}${month}${month.length === 2 ? '/' : ''}${year}`;
}
