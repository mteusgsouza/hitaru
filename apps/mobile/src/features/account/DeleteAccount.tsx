import { Button, Text, TextField } from '@hitaru/ui';
import { useState } from 'react';
import { FeedbackBox } from '@/components/FeedbackBox';

interface DeleteAccountProps {
  /** Conta do Google ou da Apple: confirma com o e-mail. */
  passwordless: boolean;
  busy: boolean;
  onDelete: (confirmation: string) => Promise<void>;
}

/** Um toque não basta: explica o que some e pede a senha (ou o e-mail). */
export function DeleteAccount({ passwordless, busy, onDelete }: DeleteAccountProps) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState('');
  if (!open) return <Button title="Apagar conta" variant="ghost" disabled={busy} onPress={() => setOpen(true)} />;

  const cancel = () => {
    setOpen(false);
    setTyped('');
  };
  return (
    <>
      <FeedbackBox tone="error" title="Apagar a conta para sempre?"
        message="A cópia do seu progresso na nuvem e os decks que você publicou serão apagados. O progresso continua neste aparelho." />
      <TextField label={passwordless ? 'Digite o e-mail da conta para confirmar' : 'Sua senha'} value={typed}
        onChangeText={setTyped} secureTextEntry={!passwordless} autoCapitalize="none"
        autoComplete={passwordless ? 'off' : 'current-password'} />
      <Button title="Apagar conta para sempre" variant="accent" loading={busy} disabled={!typed}
        onPress={() => onDelete(typed)} />
      <Button title="Cancelar" variant="secondary" disabled={busy} onPress={cancel} />
      <Text variant="caption" color="textMuted">
        Não dá para desfazer.
      </Text>
    </>
  );
}
