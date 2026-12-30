import { Button, Surface, Text, makeStyles } from '@hitaru/ui';
import { type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { openScreen } from '@/navigation/openScreen';

interface ReportSectionProps {
  title: string;
  note?: string;
  children: ReactNode;
}

export function ReportSection({ title, note, children }: ReportSectionProps) {
  const styles = useStyles();
  return (
    <Surface style={styles.card}>
      <View style={styles.header}>
        <Text variant="heading" accessibilityRole="header">
          {title}
        </Text>
        {note ? (
          <Text variant="caption" color="textMuted">
            {note}
          </Text>
        ) : null}
      </View>
      {children}
    </Surface>
  );
}

/** Título de um gráfico dentro da seção. */
export function ChartTitle({ children }: { children: string }) {
  return (
    <Text variant="label" accessibilityRole="header">
      {children}
    </Text>
  );
}

interface SectionEmptyProps {
  message: string;
  action: string;
  href: Href;
}

/** O que fazer para preencher um bloco sem dados. */
export function SectionEmpty({ message, action, href }: SectionEmptyProps) {
  return (
    <>
      <Text color="textMuted">{message}</Text>
      <Button title={action} variant="secondary" onPress={() => openScreen(href)} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  card: { gap: t.spacing(3) },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: t.spacing(2) },
}));
