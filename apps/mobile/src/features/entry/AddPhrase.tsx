import { Button, Text, TextField, makeStyles } from '@hitaru/ui';
import { useState } from 'react';
import { View } from 'react-native';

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
          <TextField label="Adicionar frase ou palavra" hideLabel placeholder="Adicionar frase ou palavra"
            value={text} onChangeText={setText} onSubmitEditing={add} />
        </View>
        <View style={styles.time}>
          <TextField label="Momento (opcional)" hideLabel placeholder="00:00" value={timestamp}
            onChangeText={setTimestamp} onSubmitEditing={add} />
        </View>
      </View>
      <Button title="Adicionar" variant="secondary" disabled={!text.trim()} onPress={add} />
      <Text variant="caption" color="textMuted">
        Leitura e significado são preenchidos pelo dicionário; dá para ajustar.
      </Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  form: { gap: t.spacing(2) },
  row: { flexDirection: 'row', gap: t.spacing(2) },
  text: { flex: 1 },
  time: { width: t.spacing(22) },
}));
