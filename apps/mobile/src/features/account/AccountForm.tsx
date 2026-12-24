import { Button, Text, TextField, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { FeedbackBox } from '@/components/FeedbackBox';
import { SocialButtons } from './SocialButtons';
import type { AccountFormState, AccountMode } from './useAccountForm';

const SUBMIT_LABELS: Record<AccountMode, string> = {
  signUp: 'Criar conta',
  signIn: 'Entrar',
  forgot: 'Enviar código',
  reset: 'Trocar senha e entrar',
};

/** Campos do passo atual; os botões ficam no rodapé (`AccountFormActions`). */
export function AccountForm({ form }: { form: AccountFormState }) {
  const styles = useStyles();
  const { mode } = form;
  return (
    <View style={styles.form}>
      {form.confirming ? (
        <FeedbackBox tone="success" title={form.resent ? 'Link reenviado' : 'Confirme seu e-mail'}
          message={`Enviamos ${form.resent ? 'outro' : 'um'} link para ${form.email.trim()}. Depois de abrir, volte aqui e entre.`} />
      ) : null}
      {mode === 'forgot' ? <Text color="textMuted">Enviaremos um código para você criar uma senha nova.</Text> : null}
      {mode === 'reset' ? (
        <FeedbackBox tone="success" title="Veja seu e-mail"
          message={`Se ${form.email.trim()} tiver uma conta, o código chega em instantes.`} />
      ) : (
        <TextField label="E-mail" placeholder="voce@exemplo.com" value={form.email} onChangeText={form.setEmail}
          keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" />
      )}
      {mode === 'reset' ? (
        <TextField label="Código" value={form.code} onChangeText={form.setCode} keyboardType="number-pad" autoComplete="one-time-code" />
      ) : null}
      {mode === 'forgot' ? null : <PasswordField form={form} />}
      {form.error ? <Text color="accent">{form.error}</Text> : null}
      {form.conflict ? (
        <FeedbackBox tone="error" title="Este aparelho tem o progresso de outra conta"
          message="Para continuar, ele será apagado daqui. O que já foi sincronizado continua na outra conta; o que não foi se perde." />
      ) : null}
      <SocialButtons form={form} />
    </View>
  );
}

function PasswordField({ form }: { form: AccountFormState }) {
  const creating = form.mode !== 'signIn';
  return (
    <TextField label={form.mode === 'reset' ? 'Senha nova' : 'Senha'} placeholder={creating ? 'mínimo 8 caracteres' : undefined}
      value={form.password} onChangeText={form.setPassword} onSubmitEditing={form.submit} secureTextEntry
      autoCapitalize="none" autoComplete={creating ? 'new-password' : 'current-password'} />
  );
}

export function AccountFormActions({ form }: { form: AccountFormState }) {
  const { mode, busy, goTo } = form;
  if (form.conflict) {
    return (
      <>
        <Button title="Apagar daqui e continuar" variant="accent" size="lg" loading={busy} onPress={form.replaceAndSubmit} />
        <Button title="Cancelar" variant="secondary" disabled={busy} onPress={form.cancelReplace} />
      </>
    );
  }
  return (
    <>
      <Button title={SUBMIT_LABELS[mode]} variant="accent" size="lg" loading={busy} onPress={form.submit} />
      {form.canResend ? <Button title="Reenviar confirmação" variant="secondary" disabled={busy} onPress={form.resend} /> : null}
      {mode === 'signIn' ? <Button title="Esqueci a senha" variant="ghost" disabled={busy} onPress={() => goTo('forgot')} /> : null}
      {mode === 'reset' ? <Button title="Pedir outro código" variant="ghost" disabled={busy} onPress={() => goTo('forgot')} /> : null}
      <Button title={mode === 'signIn' ? 'Criar uma conta' : 'Já tenho conta'} variant="ghost" disabled={busy}
        onPress={() => goTo(mode === 'signIn' ? 'signUp' : 'signIn')} />
    </>
  );
}

const useStyles = makeStyles((t) => ({ form: { gap: t.spacing(3) } }));
