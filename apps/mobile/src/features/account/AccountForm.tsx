import { Button, Text, TextField, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import type { AccountFormState } from './useAccountForm';

/** Campos de e-mail e senha; os botões ficam no rodapé (`AccountFormActions`). */
export function AccountForm({ form }: { form: AccountFormState }) {
  const styles = useStyles();
  const creating = form.mode === 'signUp';
  return (
    <View style={styles.form}>
      {form.confirming ? (
        <FeedbackBox tone="success" title="Confirme seu e-mail"
          message={`Enviamos um link para ${form.email.trim()}. Depois de abrir, volte aqui e entre.`} />
      ) : null}
      <TextField label="E-mail" placeholder="voce@exemplo.com" value={form.email} onChangeText={form.setEmail}
        keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      <TextField label="Senha" placeholder={creating ? 'mínimo 8 caracteres' : undefined} value={form.password}
        onChangeText={form.setPassword} onSubmitEditing={form.submit} secureTextEntry autoCapitalize="none"
        autoComplete={creating ? 'new-password' : 'current-password'} />
      {form.error ? <Text color="accent">{form.error}</Text> : null}
      {form.conflict ? (
        <FeedbackBox tone="error" title="Este aparelho tem o progresso de outra conta"
          message="Para continuar, ele será apagado daqui. O que já foi sincronizado continua na outra conta; o que não foi se perde." />
      ) : null}
    </View>
  );
}

export function AccountFormActions({ form }: { form: AccountFormState }) {
  const creating = form.mode === 'signUp';
  if (form.conflict) {
    return (
      <>
        <Button title="Apagar daqui e continuar" variant="accent" size="lg" loading={form.busy} onPress={form.replaceAndSubmit} />
        <Button title="Cancelar" variant="secondary" disabled={form.busy} onPress={form.cancelReplace} />
      </>
    );
  }
  return (
    <>
      <Button title={creating ? 'Criar conta' : 'Entrar'} variant="accent" size="lg" loading={form.busy} onPress={form.submit} />
      <Button title={creating ? 'Já tenho conta' : 'Criar uma conta'} variant="ghost" disabled={form.busy} onPress={form.switchMode} />
    </>
  );
}

const useStyles = makeStyles((t) => ({ form: { gap: t.spacing(3) } }));
