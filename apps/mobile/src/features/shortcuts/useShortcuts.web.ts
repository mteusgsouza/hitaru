import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef } from 'react';
import { actionFor, type Shortcuts } from './keys';

const TYPING = 'input, textarea, select, [contenteditable="true"]';

/** O foco veio do Tab, não do mouse. O `:focus-visible` não serve: qualquer tecla o liga depois de um clique. */
let tabbing = false;

/** Quem digita, ou chegou a um botão pelo Tab, espera o comportamento normal da tecla. */
function keepsKey({ key, target }: KeyboardEvent): boolean {
  if (!(target instanceof Element) || target === document.body) return false;
  return target.matches(TYPING) || (tabbing && (key === ' ' || key === 'Enter'));
}

/** Atalhos da tela em foco. As ações podem mudar a cada render: vale sempre a última. */
export function useShortcuts(shortcuts: Shortcuts): void {
  const latest = useRef(shortcuts);
  useEffect(() => {
    latest.current = shortcuts;
  });

  useFocusEffect(
    useCallback(() => {
      const onPointerDown = () => {
        tabbing = false;
      };
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Tab') tabbing = true;
        if (event.isComposing || keepsKey(event)) return;
        const action = actionFor(event, latest.current);
        if (!action) return;
        // Sem isso, Espaço rolaria a tela ou repetiria o último botão clicado com o mouse.
        event.preventDefault();
        event.stopPropagation();
        // O botão clicado antes ganharia o contorno de foco ao apertar a tecla.
        if (!tabbing && event.target instanceof HTMLElement) event.target.blur();
        action();
      };
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('pointerdown', onPointerDown, true);
      return () => {
        window.removeEventListener('keydown', onKeyDown, true);
        window.removeEventListener('pointerdown', onPointerDown, true);
      };
    }, []),
  );
}
