import { addDays, elapsed, startOfDay, type ReportPeriod } from '@hitaru/core';
import { Button, SegmentedControl, Text, TextField, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { Stepper } from '@/components/Stepper';
import { maskDay } from '@/shared/dayInput';
import { formatDates, formatNumericDay, parseDay, spanTitle } from '@/shared/reportText';
import type { ReportState } from './useReport';

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: 'week', label: 'Semana' },
  { value: 'month', label: 'Mês' },
  { value: 'year', label: 'Ano' },
  { value: 'custom', label: 'Outras datas' },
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

/** Antes disso não há registro de estudo, nem trazido do Anki. */
const FIRST_YEAR = 2000;

function DateFields({ state }: { state: ReportState }) {
  const styles = useStyles();
  const [from, setFrom] = useState(formatNumericDay(state.span.start));
  const [to, setTo] = useState(formatNumericDay(addDays(state.span.end, -1)));
  const [error, setError] = useState<string | null>(null);

  const apply = () => {
    const [first, last] = [parseDay(from), parseDay(to)];
    if (!first || !last) return setError('Escreva as datas como DD/MM/AAAA.');
    if (first.getFullYear() < FIRST_YEAR) return setError(`Escolha um começo a partir do ano ${FIRST_YEAR}.`);
    if (last < first) return setError('O fim do período vem antes do começo.');
    if (first > state.now) return setError('O período ainda não começou.');
    setError(null);
    // Um fim lá na frente só somaria dias vazios.
    state.pickDates(first, last > state.now ? startOfDay(state.now) : last);
  };
  return (
    <View style={styles.root}>
      <View style={styles.fields}>
        <View style={styles.field}>
          <TextField label="De" value={from} onChangeText={(typed) => setFrom(maskDay(typed, from))} placeholder="DD/MM/AAAA"
            keyboardType="number-pad" onSubmitEditing={apply} />
        </View>
        <View style={styles.field}>
          <TextField label="Até" value={to} onChangeText={(typed) => setTo(maskDay(typed, to))} placeholder="DD/MM/AAAA"
            keyboardType="number-pad" onSubmitEditing={apply} />
        </View>
      </View>
      {error ? <Text color="accent">{error}</Text> : null}
      <Button title="Mostrar período" variant="secondary" onPress={apply} />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(3) },
  fields: { flexDirection: 'row', gap: t.spacing(2) },
  field: { flex: 1 },
}));
