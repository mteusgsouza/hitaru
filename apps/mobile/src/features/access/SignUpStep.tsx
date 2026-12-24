import { TextLink } from '@hitaru/ui';
import { EmailField, PasswordField, StepActions, StepHead } from './StepParts';
import { SocialButtons } from './SocialButtons';
import type { AccessState } from './useAccess';

/** `carriesProgress`: a pessoa já usava o app sem conta neste aparelho. */
export function SignUpStep({ access, carriesProgress }: { access: AccessState; carriesProgress: boolean }) {
  return (
    <>
      <StepHead title="Criar conta">
        Guarde seu progresso e continue em qualquer aparelho.
        {carriesProgress ? ' O que você já fez aqui vai junto.' : ''}
      </StepHead>
      <SocialButtons access={access} />
      <EmailField access={access} />
      {access.errorCode === 'email_exists' ? (
        <TextLink title="Entrar com este e-mail" onPress={() => access.swap('signIn')} />
      ) : null}
      <PasswordField access={access} creating="Senha" onSubmit={access.signUp} />
      <StepActions access={access} title="Continuar" onPress={access.signUp}>
        <TextLink title="Já tenho conta" disabled={access.busy} onPress={() => access.swap('signIn')} />
      </StepActions>
    </>
  );
}
