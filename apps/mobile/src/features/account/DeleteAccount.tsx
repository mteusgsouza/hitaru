import { Text, TextField, TextLink } from '@hitaru/ui';
import { useState } from 'react';
import { ActionRow } from '@/components/ActionRow';
import { FeedbackBox } from '@/components/FeedbackBox';

interface DeleteAccountProps {
  /** Conta do Google ou da Apple: confirma com o e-mail. */
  passwordless: boolean;
  busy: boolean;
  error: string | null;
  onDelete: (confirmation: string) => void;
  onCancel: () => void;
}

/** Um toque não basta: explica o que some e pede a senha (ou o e-mail). */
export function DeleteAccount({ passwordless, busy, error, onDelete, onCancel }: DeleteAccountProps) {
  const [typed, setTyped] = useState('');
  return (
    <>
      <Text variant="title" accessibilityRole="header">
        Apagar a conta?
      </Text>
      <FeedbackBox tone="error" title="Não dá para desfazer."
        message="A cópia do seu progresso na nuvem e os decks que você publicou serão apagados. O progresso continua neste aparelho." />
      <TextField label={passwordless ? 'Digite o e-mail da conta para confirmar' : 'Sua senha'} labelInside value={typed}
        onChangeText={setTyped} secureTextEntry={!passwordless} autoCapitalize="none"
        autoComplete={passwordless ? 'off' : 'current-password'} />
      <ActionRow title="Apagar conta" danger busy={busy} disabled={!typed} error={error} onPress={() => onDelete(typed)}>
        <TextLink title="Cancelar" disabled={busy} onPress={onCancel} />
      </ActionRow>
    </>
  );
}
