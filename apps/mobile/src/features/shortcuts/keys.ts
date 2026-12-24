import type { Rating } from '@hitaru/core';

/** Tecla (nome de `KeyboardEvent.key`, letras em maiúscula) → ação; vazio = sem efeito agora. */
export type Shortcuts = Partial<Record<string, (() => void) | null>>;

export interface KeyPress {
  key: string;
  repeat: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

/** A ação de uma tecla. Segurar a tecla ou combiná-la com Ctrl/Alt/Cmd não conta como atalho. */
export function actionFor(press: KeyPress, shortcuts: Shortcuts): (() => void) | null {
  if (press.repeat || press.ctrlKey || press.metaKey || press.altKey) return null;
  const key = press.key.length === 1 ? press.key.toUpperCase() : press.key;
  return shortcuts[key] ?? null;
}

/** Espaço e Enter: o botão principal da tela. */
export const primaryKeys = (action: (() => void) | null): Shortcuts => ({ ' ': action, Enter: action });

/** 1 a 4 na ordem dos botões, como no Anki; Espaço e Enter = "Acertei". */
export const ratingKeys = (onRate: (rating: Rating) => void): Shortcuts => ({
  1: () => onRate('again'),
  2: () => onRate('hard'),
  3: () => onRate('good'),
  4: () => onRate('easy'),
  ...primaryKeys(() => onRate('good')),
});

/** 1 a 9 para os primeiros itens de uma lista. */
export const numberKeys = <T>(items: readonly T[], onPick: (item: T, index: number) => void): Shortcuts =>
  Object.fromEntries(items.slice(0, 9).map((item, i) => [String(i + 1), () => onPick(item, i)]));

export const RATING_HINT = '1 a 4: responder · Espaço: Acertei';
