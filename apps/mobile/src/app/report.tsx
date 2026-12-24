import { MAX_REPORT_DETAILS, REPORT_REASONS, type DeckId } from '@hitaru/core';
import { Button, Text, TextField } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { ChipGroup } from '@/components/ChipGroup';
import { FeedbackBox } from '@/components/FeedbackBox';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { SignInPrompt } from '@/features/community/SignInPrompt';
import { useReport } from '@/features/community/useReport';
import { REPORT_LABELS } from '@/shared/labels';

const REASONS = REPORT_REASONS.map((value) => ({ value, label: REPORT_LABELS[value] }));

export default function ReportScreen() {
  const { deckId, title } = useLocalSearchParams<{ deckId: string; title: string }>();
  const report = useReport(deckId as DeckId);
  const { signedIn, reason, sent, error, busy } = report;
  const writing = signedIn && !sent;

  return (
    <Screen edges={['top', 'bottom']} footer={writing ? (
      <Button title="Enviar denúncia" variant="accent" size="lg" loading={busy} disabled={!reason} onPress={report.send} />
    ) : null}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Denunciar deck
      </Text>
      <Text color="textMuted">{title}</Text>
      {signedIn === null ? <ScreenStatus error={error} /> : null}
      {signedIn === false ? <SignInPrompt reason="Para denunciar, entre na sua conta." /> : null}
      {sent ? <FeedbackBox tone="success" title="Denúncia enviada" message="Obrigado. Vamos analisar este deck." /> : null}
      {writing ? (
        <>
          <ChipGroup label="O que há de errado?" options={REASONS} value={reason} onChange={report.setReason} />
          <TextField label={reason === 'copyright' ? 'De qual obra?' : 'Detalhes (opcional)'} value={report.details}
            onChangeText={report.setDetails} maxLength={MAX_REPORT_DETAILS} />
          {error ? <Text color="accent">{error}</Text> : null}
        </>
      ) : null}
    </Screen>
  );
}
