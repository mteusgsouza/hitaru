import { examScore, type DayActivity } from '@hitaru/core';
import { Icon, KanjiTile, Surface, Text, makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ScreenStatus } from '@/components/ScreenStatus';
import { EntryRow } from '@/features/diary/EntryRow';
import { formatCount, formatDay, percent, plural } from '@/shared/format';
import { MODE_LABELS } from '@/shared/labels';
import { formatDuration } from '@/shared/reportText';
import { useDay } from './useDay';

/** O que foi feito num dia: numa tela própria no celular, ao lado do calendário no desktop. */
export function DayDetail({ date, now, titleVariant = 'title' }: { date: Date; now: Date; titleVariant?: 'title' | 'heading' }) {
  const styles = useStyles();
  const { data, error } = useDay(date);
  // Ao trocar de dia, o anterior não fica com o título do novo.
  const day = data?.date.toDateString() === date.toDateString() ? data : null;
  return (
    <View style={styles.root}>
      <View>
        <Text variant={titleVariant} accessibilityRole="header">
          {formatDay(date)}
        </Text>
        {day ? (
          <Text variant="caption" color="textMuted">
            {day.totalMs > 0 ? `${formatDuration(day.totalMs)} de japonês` : 'Sem tempo registrado'}
          </Text>
        ) : null}
      </View>
      {error ? <Text color="accent">{error}</Text> : null}
      {!day && !error ? <ScreenStatus /> : null}
      {day ? <Activities day={day} now={now} /> : null}
    </View>
  );
}

function Activities({ day, now }: { day: DayActivity; now: Date }) {
  const { modes, entries, phrases, exams, sentences, trainings } = day;
  const groups = [modes, entries, exams, sentences, trainings];
  if (groups.every((g) => g.length === 0)) return <Text color="textMuted">Nada registrado neste dia.</Text>;
  return (
    <>
      <Group title="Cards" show={modes.length > 0}>
        <ModeTimes modes={modes} />
      </Group>
      <Group title="Diário" show={entries.length > 0}>
        {entries.map((entry) => (
          <EntryRow key={entry.id} now={now}
            item={{ entry, phraseCount: phrases.filter((p) => p.entryId === entry.id).length }} />
        ))}
      </Group>
      <Group title="Frases capturadas" show={phrases.length > 0}>
        <Phrases items={phrases.map((p) => ({ id: p.id, text: p.text, note: p.meaning }))} />
      </Group>
      <Group title={exams.length === 1 ? 'Simulado' : 'Simulados'} show={exams.length > 0}>
        {exams.map((exam) => (
          <Row key={exam.id} tile={<KanjiTile glyph="試" tone="primary" />}
            title={`Simulado ${exam.level} · ${percent(examScore(exam.scores))}`}
            meta={exam.durationMs === null ? 'Sem tempo gravado' : formatDuration(exam.durationMs)} />
        ))}
      </Group>
      <Group title="Desafio da semana" show={sentences.length > 0}>
        <Phrases items={sentences.map((s, i) => ({ id: String(i), text: s.text, note: '' }))} />
      </Group>
      <Group title="Treinos feitos" show={trainings.length > 0}>
        {trainings.map((plan) => (
          <Row key={plan.id} tile={<Icon name="check" color="success" />} title={plan.name}
            meta={`${plan.time} · ${plan.durationMinutes} min na Agenda`} />
        ))}
      </Group>
    </>
  );
}

function Group({ title, show, children }: { title: string; show: boolean; children: ReactNode }) {
  const styles = useStyles();
  if (!show) return null;
  return (
    <View style={styles.group}>
      <Text variant="label" accessibilityRole="header">
        {title}
      </Text>
      {children}
    </View>
  );
}

function ModeTimes({ modes }: Pick<DayActivity, 'modes'>) {
  const styles = useStyles();
  return (
    <Surface padding={14} style={styles.list}>
      {modes.map(({ template, timeMs, answers }) => (
        <View key={template} style={styles.between}>
          <Text weight="semibold">{MODE_LABELS[template]}</Text>
          <Text color="textMuted">
            {formatDuration(timeMs)} · {answers === 1 ? '1 resposta' : `${formatCount(answers)} respostas`}
          </Text>
        </View>
      ))}
    </Surface>
  );
}

function Phrases({ items }: { items: { id: string; text: string; note: string }[] }) {
  const styles = useStyles();
  return (
    <Surface padding={14} style={styles.list} accessibilityLabel={plural(items.length, 'frase', 'frases')}>
      {items.map(({ id, text, note }) => (
        <View key={id}>
          <Text weight="serifMedium">{text}</Text>
          {note ? (
            <Text variant="caption" color="textMuted">
              {note}
            </Text>
          ) : null}
        </View>
      ))}
    </Surface>
  );
}

function Row({ tile, title, meta }: { tile: ReactNode; title: string; meta: string }) {
  const styles = useStyles();
  return (
    <Surface padding={10} style={styles.row}>
      {tile}
      <View style={styles.body}>
        <Text weight="semibold">{title}</Text>
        <Text variant="caption" color="textMuted">
          {meta}
        </Text>
      </View>
    </Surface>
  );
}

const useStyles = makeStyles((t) => ({
  root: { gap: t.spacing(4) },
  group: { gap: t.spacing(2) },
  list: { gap: t.spacing(2) },
  between: { flexDirection: 'row', justifyContent: 'space-between', gap: t.spacing(2) },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), minHeight: 60 },
  body: { flex: 1, gap: t.spacing(0.5) },
}));
