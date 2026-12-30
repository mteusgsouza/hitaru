/** O teclado japonês escreve números e sinais em largura dupla ("１９：００"): aqui viram os comuns. */
export const halfWidth = (text: string): string => text.normalize('NFKC');

/** Um inteiro digitado; vazio = 0. Qualquer outra coisa ("1e2", "30,5") vira NaN, que o caso de uso recusa. */
export function wholeNumber(text: string): number {
  const digits = halfWidth(text).trim();
  return /^\d*$/.test(digits) ? Number(digits) : Number.NaN;
}
