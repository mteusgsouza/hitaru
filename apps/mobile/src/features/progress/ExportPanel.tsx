import type { ReportFormat, ReportSpan } from '@hitaru/core';
import { ListItem, Text, makeStyles } from '@hitaru/ui';
import { useCallback } from 'react';
import { View } from 'react-native';
import { useServices } from '@/di/ServicesProvider';
import { SignInPrompt } from '@/features/community/SignInPrompt';
import { useAction } from '@/shared/useAction';
import { useAsyncData } from '@/shared/useAsyncData';

const FORMATS: { format: ReportFormat; glyph: string; title: string; meta: string }[] = [
  { format: 'pdf', glyph: '紙', title: 'PDF', meta: 'Resumo, calendário e gráficos, para ler ou imprimir' },
  { format: 'csv', glyph: '表', title: 'CSV', meta: 'Uma linha por atividade, para abrir no Excel' },
];

/** Exporta o período que está na tela. */
export function ExportPanel({ span, onDone }: { span: ReportSpan; onDone: () => void }) {
  const styles = useStyles();
  const { exportStudyReport, hasSession, hasAccounts } = useServices();
  const { data: signedIn } = useAsyncData(useCallback(() => hasSession.execute(), [hasSession]));
  const { run, error, busy } = useAction();

  const start = async (format: ReportFormat) => {
    const done = await run(async () => {
      await exportStudyReport.execute(span, format);
      return true;
    });
    if (done) onDone();
  };
  return (
    <View style={styles.root}>
      <Text variant="heading" accessibilityRole="header">
        Exportar relatório
      </Text>
      {error ? <Text color="accent">Não foi possível exportar. {error}</Text> : null}
      {hasAccounts && signedIn === false ? (
        <SignInPrompt reason="Para exportar, entre na sua conta." />
      ) : (
        FORMATS.map(({ format, ...item }) => (
          <ListItem key={format} {...item} onPress={busy ? undefined : () => void start(format)} />
        ))
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(2.5) },
}));
