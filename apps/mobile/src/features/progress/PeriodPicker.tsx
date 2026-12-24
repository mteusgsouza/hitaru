import { addDays, elapsed, type ReportPeriod } from '@hitaru/core';
import { Button, IconButton, SegmentedControl, Text, TextField, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { formatDates, formatNumericDay, parseDay, spanTitle } from '@/shared/reportText';
import type { ReportState } from './useReport';

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
  { value: 'custom', label: 'Período' },
];

export function PeriodPicker({ state }: { state: ReportState }) {
  const styles = useStyles();
  const { span, now } = state;
  const shown = elapsed(span, now);
  const title = spanTitle(span, now);
  const dates = formatDates(shown, now);
  return (
    <View style={styles.root}>
      <SegmentedControl options={PERIODS} value={span.period} onChange={state.pickPeriod} />
      {span.period === 'custom' ? <DateFields key={span.start.getTime() + span.end.getTime()} state={state} /> : null}
      <Stepper title={title} note={dates === title ? null : dates} what="Período" onStep={state.step}
        canGoForward={state.canStepForward} />
    </View>
  );
}

interface StepperProps {
  title: string;
  note?: string | null;
  /** "Período" ou "Mês", para os rótulos dos botões. */
  what: string;
  onStep: (direction: -1 | 1) => void;
  canGoForward: boolean;
}

/** Título com setas para o anterior e o seguinte. */
export function Stepper({ title, note, what, onStep, canGoForward }: StepperProps) {
  const styles = useStyles();
  return (
    <View style={styles.stepper}>
      <IconButton icon="previous" label={`${what} anterior`} onPress={() => onStep(-1)} />
      <View style={styles.title} accessibilityLiveRegion="polite">
        <Text variant="heading" accessibilityRole="header" style={styles.centered}>
          {title}
        </Text>
        {note ? (
          <Text variant="caption" color="textMuted" style={styles.centered}>
            {note}
          </Text>
        ) : null}
      </View>
      <View style={canGoForward ? null : styles.disabled}>
        <IconButton icon="next" label={`${what} seguinte`} disabled={!canGoForward}
          accessibilityState={{ disabled: !canGoForward }} onPress={() => onStep(1)} />
      </View>
    </View>
  );
}

function DateFields({ state }: { state: ReportState }) {
  const styles = useStyles();
  const [from, setFrom] = useState(formatNumericDay(state.span.start));
  const [to, setTo] = useState(formatNumericDay(addDays(state.span.end, -1)));
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const [first, last] = [parseDay(from), parseDay(to)];
    if (!first || !last) return setError('Escreva as datas como DD/MM/AAAA.');
    if (last < first) return setError('O fim do período vem antes do começo.');
    if (first > state.now) return setError('O período ainda não começou.');
    setError(null);
    state.pickDates(first, last);
  };
  return (
    <View style={styles.root}>
      <View style={styles.fields}>
        <View style={styles.field}>
          <TextField label="De" value={from} onChangeText={setFrom} placeholder="DD/MM/AAAA" onSubmitEditing={apply} />
        </View>
        <View style={styles.field}>
          <TextField label="Até" value={to} onChangeText={setTo} placeholder="DD/MM/AAAA" onSubmitEditing={apply} />
        </View>
      </View>
      {error ? <Text color="accent">{error}</Text> : null}
      <Button title="Mostrar período" variant="secondary" onPress={apply} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(3) },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(2) },
  title: { flex: 1, gap: t.spacing(0.5) },
  centered: { textAlign: 'center' },
  disabled: { opacity: 0.4 },
  fields: { flexDirection: 'row', gap: t.spacing(2) },
  field: { flex: 1 },
}));
