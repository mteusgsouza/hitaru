import { startOfDay } from '@hitaru/core';
import { MonthCalendar, Reveal, Surface, TextField, makeStyles, type MonthCalendarDay } from '@hitaru/ui';
import { useState } from 'react';
import { Keyboard, View } from 'react-native';
import { WEEKDAY_NAMES } from '@/shared/activityLabels';
import { DAY_LENGTH, maskDay } from '@/shared/dayInput';
import { monthName } from '@/shared/format';
import { formatMonth, formatNumericDay, parseDay } from '@/shared/reportText';
import { Stepper } from './Stepper';

interface DateFieldProps {
  label: string;
  /** DD/MM/AAAA, talvez pela metade. */
  value: string;
  onChange: (value: string) => void;
  error?: string | null;
  hint?: string;
  now: Date;
}

const monthOf = (date: Date, step = 0) => new Date(date.getFullYear(), date.getMonth() + step, 1);

/** Uma data de hoje em diante, digitada ou escolhida no calendário. */
export function DateField({ label, value, onChange, error, hint, now }: DateFieldProps) {
  const styles = useStyles();
  const [typing, setTyping] = useState(false);
  /** O mês aberto no calendário; null = fechado. */
  const [month, setMonth] = useState<Date | null>(null);
  const picked = parseDay(value);
  const opening = picked && picked > now ? picked : now;

  const type = (typed: string) => {
    const next = maskDay(typed, value);
    const day = parseDay(next);
    if (month && day && day > now) setMonth(monthOf(day));
    onChange(next);
  };
  const toggle = () => {
    Keyboard.dismiss();
    setMonth(month ? null : monthOf(opening));
  };
  const pick = (day: string) => {
    onChange(day);
    setMonth(null);
  };
  return (
    <View style={styles.root}>
      {/* Reclamar de uma data que ainda está sendo escrita só atrapalha. */}
      <TextField label={label} placeholder="DD/MM/AAAA" value={value} onChangeText={type} keyboardType="number-pad"
        autoComplete="off" onFocus={() => setTyping(true)} onBlur={() => setTyping(false)} hint={hint}
        error={typing && value.length < DAY_LENGTH ? null : error}
        action={{ icon: 'calendar', label: month ? 'Fechar o calendário' : 'Abrir o calendário', onPress: toggle, expanded: !!month }} />
      {month ? (
        <Reveal motion="rise">
          <Surface style={styles.calendar}>
            <Stepper title={formatMonth(month)} what="Mês" canGoBack={month > now} onStep={(step) => setMonth(monthOf(month, step))} />
            <MonthCalendar compact weekdays={WEEKDAY_NAMES} offset={(month.getDay() + 6) % 7} days={daysOf(month, now)}
              selected={picked && formatNumericDay(picked)} onSelect={pick} />
          </Surface>
        </Reveal>
      ) : null}
    </View>
  );
}

function daysOf(month: Date, now: Date): MonthCalendarDay[] {
  const today = startOfDay(now);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(month.getFullYear(), month.getMonth(), index + 1);
    return {
      id: formatNumericDay(date),
      day: index + 1,
      value: '',
      level: 0,
      marks: [],
      label: `${index + 1} de ${monthName(date)} de ${date.getFullYear()}`,
      today: date.getTime() === today.getTime(),
      disabled: date < today,
    };
  });
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(2) },
  calendar: { gap: t.spacing(3), maxWidth: 420 },
}));
