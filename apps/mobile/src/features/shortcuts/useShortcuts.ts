import type { Shortcuts } from './keys';

/** No celular não há atalhos; a versão web (`useShortcuts.web.ts`) escuta o teclado. */
export function useShortcuts(shortcuts: Shortcuts): void {
  void shortcuts;
}
