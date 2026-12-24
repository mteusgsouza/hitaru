import type { JlptLevel, MockExam, MockExamResult } from '@hitaru/core';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { errorMessage } from '@/shared/useAsyncData';
import { useCountdown } from './useCountdown';

interface Running {
  exam: MockExam;
  /** Instante em que o tempo acaba: continua valendo se o app ficar em segundo plano. */
  deadline: number;
}

/** Simulado cronometrado: uma tentativa, corrigida ao terminar ou quando o tempo acaba. */
export function useMockExam(level: JlptLevel) {
  const { startMockExam, submitMockExam, clock } = useServices();
  const [running, setRunning] = useState<Running | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [result, setResult] = useState<MockExamResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const submitting = useRef(false);

  useEffect(() => {
    let active = true;
    startMockExam.execute(level).then(
      (exam) => {
        if (!active) return;
        setAnswers(exam.questions.map(() => null));
        setRunning({ exam, deadline: clock.now().getTime() + exam.durationMs });
      },
      (e) => active && setError(errorMessage(e)),
    );
    return () => {
      active = false;
    };
  }, [startMockExam, clock, level]);

  const submit = useCallback(async () => {
    if (!running || submitting.current) return;
    submitting.current = true;
    const startedAt = running.deadline - running.exam.durationMs;
    const spentMs = clock.now().getTime() - startedAt;
    try {
      setResult(await submitMockExam.execute(running.exam, answers, spentMs));
      setError(null);
    } catch (e) {
      submitting.current = false;
      setError(errorMessage(e));
    }
  }, [running, answers, submitMockExam, clock]);

  const ticking = running !== null && result === null;
  const remainingMs = useCountdown(ticking ? running.deadline : null);
  const timedOut = ticking && remainingMs === 0;
  useEffect(() => {
    if (timedOut) void submit();
  }, [timedOut, submit]);

  const questions = running?.exam.questions ?? [];
  return {
    question: questions[index] ?? null,
    index,
    total: questions.length,
    selected: answers[index] ?? null,
    remainingMs,
    result,
    error,
    choose: (option: number) => setAnswers((all) => all.map((a, i) => (i === index ? option : a))),
    back: () => setIndex((i) => Math.max(0, i - 1)),
    next: () => (index + 1 < questions.length ? setIndex(index + 1) : void submit()),
  };
}
