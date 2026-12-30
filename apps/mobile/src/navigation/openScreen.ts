import { router } from 'expo-router';

type Href = Parameters<typeof router.push>[0];

/** Dá tempo de a tela nova cobrir o botão, mesmo num aparelho lento. */
const REPEAT_MS = 700;

let last = { target: '', at: 0 };

/** Abre uma tela por cima da atual. Um segundo toque no mesmo botão abriria a mesma tela de novo, por baixo. */
export function openScreen(href: Href): void {
  const target = JSON.stringify(href);
  const now = Date.now();
  if (target === last.target && now - last.at < REPEAT_MS) return;
  last = { target, at: now };
  router.push(href);
}
