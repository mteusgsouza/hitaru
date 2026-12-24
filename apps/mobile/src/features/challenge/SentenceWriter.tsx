import { Button, Surface, Text, TextField, makeStyles } from '@hitaru/ui';
import type { ChallengeState } from './useChallenge';
import { useSentence } from './useSentence';

type SentenceState = ReturnType<typeof useSentence>;

interface SentenceWriterProps {
  state: ChallengeState;
  position: number;
  number: number;
}

/** Escrever, verificar e guardar a próxima frase de um desafio. */
export function SentenceWriter({ state, position, number }: SentenceWriterProps) {
  const sentence = useSentence(state, position);
  const { text, type, correction, check, busy, error } = sentence;
  return (
    <>
      <TextField label={`Frase ${number}`} placeholder="Escreva em japonês" value={text} onChangeText={type} />
      {error ? <Text color="accent">{error}</Text> : null}
      {correction ? (
        <Review sentence={sentence} />
      ) : (
        <Button title="Verificar" variant="accent" loading={busy} disabled={!text.trim()} onPress={check} />
      )}
    </>
  );
}

function Review({ sentence }: { sentence: SentenceState }) {
  const styles = useStyles();
  const { text, correction, accept, busy } = sentence;
  if (!correction) return null;
  const changed = correction.corrected !== text.trim();
  // O corretor ainda conhece poucos erros: não achar nenhum não quer dizer que a frase está certa.
  const note = correction.explanation ?? (changed ? null : 'Ainda não conferimos a gramática.');

  return (
    <>
      <Surface style={styles.correction}>
        <Text weight="bold">{changed ? 'Quase lá' : 'Releia antes de guardar'}</Text>
        {changed ? (
          <Text variant="glyph" color="success" style={styles.japanese}>
            {correction.corrected}
          </Text>
        ) : null}
        {note ? <Text color="textMuted">{note}</Text> : null}
      </Surface>
      <Button title={changed ? 'Aceitar correção' : 'Guardar frase'} variant="accent" loading={busy}
        onPress={() => accept(correction.corrected)} />
      {changed ? <Button title="Manter a minha" variant="secondary" onPress={() => accept(text)} /> : null}
    </>
  );
}

const useStyles = makeStyles((t) => ({
  correction: { gap: t.spacing(2) },
  japanese: { fontSize: 18, lineHeight: 28 },
}));
