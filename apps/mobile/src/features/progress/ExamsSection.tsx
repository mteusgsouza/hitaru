import { examScore, type JlptLevel, type MockExamResult } from '@hitaru/core';
import { Chip, StatBars, Text, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { examDay, examLevels, examRows, type ExamRow } from '@/shared/examTable';
import { plural } from '@/shared/format';
import { ChartTitle, ReportSection, SectionEmpty } from './ReportSection';

/** Quantos cabem na largura do celular; os anteriores aparecem no gráfico. */
const TABLE_LIMIT = 4;
const CHART_LIMIT = 8;

export function ExamsSection({ exams }: { exams: MockExamResult[] }) {
  const styles = useStyles();
  const levels = examLevels(exams);
  const [picked, setPicked] = useState<JlptLevel | null>(null);
  const level = picked && levels.includes(picked) ? picked : exams[exams.length - 1]?.level;
  if (!level) {
    return (
      <ReportSection title="JLPT">
        <SectionEmpty message="Nenhum simulado neste período. Faça um para acompanhar suas notas por seção."
          action="Abrir o Modo JLPT" href="/jlpt" />
      </ReportSection>
    );
  }
  const shown = exams.filter((e) => e.level === level);
  const recent = shown.slice(-CHART_LIMIT);
  const bars = recent.map((e) => ({ label: examDay(e), value: Math.round(examScore(e.scores) * 100) }));
  return (
    <ReportSection title="JLPT" note={plural(shown.length, 'simulado', 'simulados')}>
      <View style={styles.levels}>
        {levels.map((l) => (
          <Chip key={l} label={l} selected={l === level} onPress={() => setPicked(l)} />
        ))}
      </View>
      {shown.length > TABLE_LIMIT ? (
        <>
          <ChartTitle>Total de acertos, em %</ChartTitle>
          <StatBars data={bars} label="Total de acertos, em porcentagem" height={96} showValues />
        </>
      ) : null}
      <ChartTitle>{shown.length > TABLE_LIMIT ? `Acertos por seção, últimos ${TABLE_LIMIT}` : 'Acertos por seção'}</ChartTitle>
      <ExamTable exams={shown.slice(-TABLE_LIMIT)} />
    </ReportSection>
  );
}

function ExamTable({ exams }: { exams: MockExamResult[] }) {
  const { header, sections, total } = examRows(exams);
  return (
    <View>
      <Row row={{ label: '', values: header }} muted />
      {sections.map((row) => (
        <Row key={row.label} row={row} spoken={header} />
      ))}
      <Row row={total} spoken={header} bold />
    </View>
  );
}

interface RowProps {
  row: ExamRow;
  /** Datas lidas junto de cada nota. */
  spoken?: string[];
  muted?: boolean;
  bold?: boolean;
}

function Row({ row, spoken, muted, bold }: RowProps) {
  const styles = useStyles();
  const text = { color: muted ? ('textMuted' as const) : ('text' as const), weight: bold ? ('bold' as const) : undefined };
  const label = spoken ? `${row.label}: ${row.values.map((v, i) => `${spoken[i]} ${v}`).join(', ')}` : undefined;
  return (
    <View accessible={!!label} accessibilityLabel={label} style={styles.row}>
      <Text {...text} style={styles.name}>
        {row.label}
      </Text>
      {row.values.map((value, index) => (
        <Text key={index} {...text} style={styles.value}>
          {value}
        </Text>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  levels: { flexDirection: 'row', gap: t.spacing(2) },
  row: { flexDirection: 'row', gap: t.spacing(1), paddingVertical: t.spacing(1) },
  name: { flex: 1 },
  value: { width: 46, textAlign: 'right' },
}));
