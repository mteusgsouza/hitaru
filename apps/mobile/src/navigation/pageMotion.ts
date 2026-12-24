import type { Motion } from '@hitaru/ui';
import { isFocusRoute } from '@/components/tabs';

/** O que a tela é para quem navega: mais um nível, uma tarefa à parte ou um modo de foco total. */
type PageKind = 'level' | 'task' | 'focus';

/** Formulários que a pessoa abre, termina (ou abandona) e volta para onde estava. */
const TASK_ROUTES = ['deck/form', 'note/form', 'entry/form', 'goals', 'publish', 'report'];

/** `name` é o nome da rota no Stack (ex.: `deck/[id]`). */
function pageKind(name: string): PageKind {
  if (isFocusRoute(`/${name}`)) return 'focus';
  return TASK_ROUTES.includes(name) ? 'task' : 'level';
}

/** No celular quem anima é o sistema; o gesto de voltar continua o dele. */
const NATIVE = { level: 'default', task: 'slide_from_bottom', focus: 'fade_from_bottom' } as const;

export const nativeAnimation = (name: string, reduced: boolean) => (reduced ? 'fade' : NATIVE[pageKind(name)]);

/** Na web o Stack só troca uma tela pela outra; o movimento é nosso. */
const ENTER: Record<PageKind, Motion> = { level: 'forward', task: 'sheet', focus: 'dive' };

export const enterMotion = (name: string): Motion => ENTER[pageKind(name)];

/** A tela de baixo só se desloca se a que saiu veio do lado; atrás de uma tarefa ela estava parada. */
export const returnMotion = (coveredBy: string): Motion => (pageKind(coveredBy) === 'level' ? 'back' : 'fade');
