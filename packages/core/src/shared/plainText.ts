/** Sem acentos e em minúsculas. O intervalo é só o dos acentos latinos: o ゛ do kana não pode sair. */
export const plainText = (text: string): string =>
  text.normalize('NFKC').normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFC').trim().toLowerCase();
