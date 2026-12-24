const ENTITIES: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

const decodeEntity = (whole: string, code: string): string => {
  if (!code.startsWith('#')) return ENTITIES[code.toLowerCase()] ?? whole;
  const point = /^#x/i.test(code) ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
  return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : whole;
};

/** HTML de um campo do Anki → texto simples, sem mídia nem marcação de cloze. */
function plain(html: string): string {
  return html
    .replace(/<(style|script|rt|rp)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<br\s*\/?>|<\/(div|p|li|tr)>/gi, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/\[(sound|anki):[^\]]*\]/g, '')
    .replace(/\{\{c\d+::([\s\S]*?)(?:::[^}]*)?\}\}/g, '$1')
    .replace(/&(#?\w+);/g, decodeEntity);
}

const collapse = (text: string) => text.replace(/\s+/g, ' ').trim();

/** Furigana do Anki: "食[た]べる", com espaço antes do kanji no meio da frase. */
const FURIGANA = / ?([^\s[\]>]+?)\[([^\]]*)\]/g;

export const cleanText = (html: string) => collapse(plain(html).replace(FURIGANA, '$1'));

/** A leitura escrita em furigana, ou '' se o campo não tem. */
export function furiganaReading(html: string): string {
  const text = plain(html);
  return /\[[ぁ-ヿ]+\]/.test(text) ? collapse(text.replace(FURIGANA, '$2')) : '';
}

export const toHtml = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
