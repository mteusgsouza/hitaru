import { Button, Text, TextField } from '@hitaru/ui';
import { useState } from 'react';
import { FeedbackBox } from '@/components/FeedbackBox';

interface DeleteAccountProps {
  busy: boolean;
  onDelete: (password: string) => Promise<void>;
}

/** Um toque não basta: explica o que some e pede a senha. */
export function DeleteAccount({ busy, onDelete }: DeleteAccountProps) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  if (!open) return <Button title="Apagar conta" variant="ghost" disabled={busy} onPress={() => setOpen(true)} />;

  const cancel = () => {
    setOpen(false);
    setPassword('');
  };
  return (
    <>
      <FeedbackBox tone="error" title="Apagar a conta para sempre?"
        message="A cópia do seu progresso na nuvem e os decks que você publicou serão apagados. O progresso continua neste aparelho." />
      <TextField label="Sua senha" value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none"
        autoComplete="current-password" />
      <Button title="Apagar conta para sempre" variant="accent" loading={busy} disabled={!password}
        onPress={() => onDelete(password)} />
      <Button title="Cancelar" variant="secondary" disabled={busy} onPress={cancel} />
      <Text variant="caption" color="textMuted">
        Não dá para desfazer.
      </Text>
    </>
  );
}
