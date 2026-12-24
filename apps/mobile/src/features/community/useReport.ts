import type { DeckId, ReportReason } from '@hitaru/core';
import { useCallback, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

export function useReport(deckId: DeckId) {
  const { getAccountStatus, reportDeck } = useServices();
  const load = useCallback(() => getAccountStatus.execute(), [getAccountStatus]);
  const { data: status, error } = useAsyncData(load);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState('');
  const [sent, setSent] = useState(false);
  const action = useAction();

  const send = () =>
    action.run(async () => {
      if (!reason) return;
      await reportDeck.execute({ deckId, reason, details });
      setSent(true);
    });

  return {
    /** null = ainda carregando. */
    signedIn: status && status.account !== null,
    reason, setReason, details, setDetails, sent, send,
    busy: action.busy,
    error: action.error ?? error,
  };
}
