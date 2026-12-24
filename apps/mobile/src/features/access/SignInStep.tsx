import { TextLink } from '@hitaru/ui';
import { EmailField, PasswordField, StepActions, StepHead } from './StepParts';
import { SocialButtons } from './SocialButtons';
import type { AccessState } from './useAccess';

export function SignInStep({ access }: { access: AccessState }) {
  return (
    <>
      <StepHead title="Entrar">Seu progresso volta de onde parou.</StepHead>
      <SocialButtons access={access} />
      <EmailField access={access} />
      <PasswordField access={access} onSubmit={access.signIn} />
      <StepActions access={access} title="Entrar" onPress={access.signIn}>
        <TextLink title="Esqueci a senha" disabled={access.busy} onPress={() => access.push('forgot')} />
      </StepActions>
      <TextLink title="Criar uma conta" disabled={access.busy} onPress={() => access.swap('signUp')} />
    </>
  );
}
