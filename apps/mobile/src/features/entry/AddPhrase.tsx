import { Button, Text, TextField, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';
import { LIMITS } from '@/shared/limits';

interface AddPhraseProps {
  onAdd: (text: string, timestamp: string) => Promise<boolean>;
}

export function AddPhrase({ onAdd }: AddPhraseProps) {
  const styles = useStyles();
  const [text, setText] = useState('');
  const [timestamp, setTimestamp] = useState('');
  const add = async () => {
    if (!(await onAdd(text, timestamp))) return;
    setText('');
    setTimestamp('');
  };

  return (
    <View style={styles.form}>
      <View style={styles.row}>
        <View style={styles.text}>
          <TextField label="Frase ou palavra" placeholder="em japonês" maxLength={LIMITS.expression}
            value={text} onChangeText={setText} onSubmitEditing={add} />
        </View>
        <View style={styles.time}>
          <TextField label="Minuto da cena" placeholder="00:00" value={timestamp}
            onChangeText={setTimestamp} onSubmitEditing={add} />
        </View>
      </View>
      <Button title="Adicionar" variant="secondary" disabled={!text.trim()} onPress={add} />
      <Text variant="caption" color="textMuted">
        Toque no lápis de uma frase para escrever a leitura e o significado.
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  form: { gap: t.spacing(2) },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: t.spacing(2) },
  text: { flex: 1 },
  time: { width: t.spacing(28) },
}));
