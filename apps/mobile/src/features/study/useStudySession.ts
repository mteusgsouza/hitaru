import {
  requeue,
  shouldRepeatInSession,
  type CardTemplate,
  type DeckId,
  type Rating,
  type SessionQueue,
  type StudyItem,
} from '@hitaru/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage } from '@/shared/useAsyncData';
import { formatInterval } from '@/shared/format';

/** Uma sessão de estudo num único modo. A fila é montada ao abrir; o que se repete volta embaralhado. */
export function useStudySession(template: CardTemplate, deckId?: DeckId, random: () => number = Math.random) {
  const { getStudySession, answerCard, scheduler, clock } = useServices();
  const [queue, setQueue] = useState<SessionQueue<StudyItem> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const shownAt = useRef(0);
  const answering = useRef(false);

  useEffect(() => {
    let active = true;
    getStudySession.execute({ template, deckId }).then(
      (items) => {
        shownAt.current = clock.now().getTime();
        if (active) setQueue({ items, fresh: items.length, index: 0 });
      },
      (e) => active && setError(errorMessage(e)),
    );
    return () => {
      active = false;
    };
  }, [getStudySession, clock, template, deckId]);

  const item = queue?.items[queue.index] ?? null;

  const rate = useCallback(
    async (rating: Rating) => {
      if (!queue || !item || answering.current) return;
      answering.current = true;
      try {
        const now = clock.now();
        const card = await answerCard.execute({ cardId: item.card.id, rating, durationMs: now.getTime() - shownAt.current });
        const items = shouldRepeatInSession(card, now) ? requeue(queue, { ...item, card }, random) : queue.items;
        shownAt.current = clock.now().getTime();
        setQueue({ ...queue, items, index: queue.index + 1 });
        setError(null);
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        answering.current = false;
      }
    },
    [queue, item, answerCard, clock, random],
  );

  return {
    loading: queue === null && !error,
    item,
    index: queue?.index ?? 0,
    total: queue?.items.length ?? 0,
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
