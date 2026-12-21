import {
  shouldRepeatInSession,
  type CardTemplate,
  type DeckId,
  type Rating,
  type StudyItem,
} from '@hitaru/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage } from '@/shared/useAsyncData';
import { formatInterval } from '@/shared/format';

interface SessionState {
  queue: StudyItem[] | null;
  index: number;
  revealed: boolean;
}

/** Uma sessão de flashcards num único modo. A fila é montada uma vez, ao abrir. */
export function useStudySession(template: CardTemplate, deckId?: DeckId) {
  const { getStudySession, answerCard, scheduler, clock } = useServices();
  const [state, setState] = useState<SessionState>({ queue: null, index: 0, revealed: false });
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef(0);
  const answering = useRef(false);

  useEffect(() => {
    let active = true;
    getStudySession.execute({ template, deckId }).then(
      (queue) => {
        shownAt.current = clock.now().getTime();
        if (active) setState({ queue, index: 0, revealed: false });
      },
      (e) => active && setError(errorMessage(e)),
    );
    return () => {
      active = false;
    };
  }, [getStudySession, clock, template, deckId]);

  const { queue, index, revealed } = state;
  const item = queue?.[index] ?? null;

  const rate = useCallback(
    async (rating: Rating) => {
      if (!item || answering.current) return;
      answering.current = true;
      try {
        const now = clock.now();
        const card = await answerCard.execute({ cardId: item.card.id, rating, durationMs: now.getTime() - shownAt.current });
        const repeat = shouldRepeatInSession(card, now) ? [{ ...item, card }] : [];
        shownAt.current = clock.now().getTime();
        setState((s) => ({ queue: [...(s.queue ?? []), ...repeat], index: s.index + 1, revealed: false }));
        setError(null);
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        answering.current = false;
      }
    },
    [item, answerCard, clock],
  );

  return {
    loading: queue === null && !error,
    item,
    index,
    total: queue?.length ?? 0,
    revealed,
    reveal: () => setState((s) => ({ ...s, revealed: true })),
    intervals: item ? previewLabels(scheduler.preview(item.card.srs, clock.now()), clock.now()) : null,
    rate,
    error,
  };
}

function previewLabels(due: Record<Rating, Date>, now: Date): Record<Rating, string> {
  return {
    again: formatInterval(now, due.again),
    hard: formatInterval(now, due.hard),
    good: formatInterval(now, due.good),
    easy: formatInterval(now, due.easy),
  };
}
