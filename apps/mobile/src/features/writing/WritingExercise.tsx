import { writingRating } from '@hitaru/core';
import { Button, Text, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import { Screen } from '@/components/Screen';
import { primaryKeys } from '@/features/shortcuts/keys';
import { ShortcutHint } from '@/features/shortcuts/ShortcutHint';
import { useShortcuts } from '@/features/shortcuts/useShortcuts';
import type { ExerciseProps } from '@/features/study/exercise';
import { plural } from '@/shared/format';
import { feedbackOf } from './feedback';
import { useWriting } from './useWriting';
import { WritingPad } from './WritingPad';

type Writing = ReturnType<typeof useWriting>;

export function WritingExercise({ item, header, onRate }: ExerciseProps) {
  const writing = useWriting(item);
  const [drawing, setDrawing] = useState(false);
  const { current, strokes, grade } = writing;
  const finish = () => onRate(writingRating(writing.mistakes, writing.guided, item.card.srs.phase));

  return (
    <Screen
      edges={['top', 'bottom']}
      scrollEnabled={!drawing}
      footer={<Actions writing={writing} onFinish={finish} onGiveUp={() => onRate('again')} />}
    >
      {header}
      <Prompt writing={writing} item={item} />
      <WritingPad
        label={`Traço ${writing.nextStroke} de ${current.paths.length}`}
        disabled={!!grade?.complete}
        guide={writing.guide ? current.paths : []}
        strokes={strokes}
        wrongFrom={grade?.mistake?.index ?? null}
        start={writing.start}
        onStroke={writing.draw}
        onDrawing={setDrawing}
      />
      {grade ? <FeedbackBox {...feedbackOf(grade)} /> : null}
      <Tools writing={writing} />
    </Screen>
  );
}

function Prompt({ writing, item }: { writing: Writing; item: ExerciseProps['item'] }) {
  const styles = useStyles();
  const { characters, index, current } = writing;
  const { meaning, reading } = item.note.fields;
  const written = characters.slice(0, index).map((c) => c.char).join('');
  const position = characters.length > 1 ? `${index + 1}º de ${characters.length} caracteres · ` : '';
  return (
    <View style={styles.prompt}>
      <Text variant="caption" color="textMuted">
        Escreva em japonês
      </Text>
      <Text variant="title" accessibilityRole="header" style={styles.center}>
        {meaning}
      </Text>
      <Text color="textMuted" style={styles.center}>
        {reading} · {position}
        {plural(current.paths.length, 'traço', 'traços')}
      </Text>
      {written ? <Text variant="glyph">{written}＿</Text> : null}
    </View>
  );
}

function Tools({ writing }: { writing: Writing }) {
  const styles = useStyles();
  const locked = isLocked(writing);
  return (
    <View style={styles.tools}>
      <View style={styles.tool}>
        <Button title="Desfazer" variant="secondary" disabled={locked} onPress={writing.undo} />
      </View>
      <View style={styles.tool}>
        <Button title="Limpar" variant="secondary" disabled={locked} onPress={writing.clear} />
      </View>
      <View style={styles.tool}>
        <Button title={writing.guide ? 'Tirar guia' : 'Ver guia'} variant="secondary" onPress={writing.toggleGuide} />
      </View>
    </View>
  );
}

/** O botão principal do momento: conferir, ir ao próximo caractere ou terminar o card. */
function primaryOf(writing: Writing, onFinish: () => void) {
  if (!writing.grade?.complete) {
    return { title: 'Verificar', run: writing.verify, disabled: writing.strokes.length === 0 || !!writing.grade };
  }
  return writing.isLast
    ? { title: 'Continuar', run: onFinish, disabled: false }
    : { title: 'Próximo caractere', run: writing.next, disabled: false };
}

const isLocked = ({ strokes, grade }: Writing) => strokes.length === 0 || !!grade?.complete;

function Actions({ writing, onFinish, onGiveUp }: { writing: Writing; onFinish: () => void; onGiveUp: () => void }) {
  const primary = primaryOf(writing, onFinish);
  const complete = !!writing.grade?.complete;
  useShortcuts({
    ...primaryKeys(primary.disabled ? null : primary.run),
    Backspace: isLocked(writing) ? null : writing.undo,
    G: writing.toggleGuide,
  });
  return (
    <>
      <Button title={primary.title} size="lg" disabled={primary.disabled} onPress={primary.run} />
      {writing.mistakes > 0 && !complete ? <Button title="Errei, rever depois" variant="ghost" onPress={onGiveUp} /> : null}
      <ShortcutHint text={complete ? `Enter: ${primary.title.toLowerCase()}` : 'Enter: verificar · Backspace: desfazer · G: guia'} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  prompt: { alignItems: 'center', gap: t.spacing(1) },
  center: { textAlign: 'center' },
  // Cada botão parte da largura do seu texto; o que não couber na tela estreita desce de linha.
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: t.spacing(2) },
  tool: { flexGrow: 1 },
}));
