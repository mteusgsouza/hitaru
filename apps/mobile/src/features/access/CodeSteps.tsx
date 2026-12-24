import { CodeField, Text, TextLink } from '@hitaru/ui';
import { EmailField, PasswordField, StepActions, StepHead } from './StepParts';
import type { AccessState } from './useAccess';

const CODE_LABEL = 'Código de 6 dígitos';

function Email({ access }: { access: AccessState }) {
  return <Text weight="semibold">{access.email.trim()}</Text>;
}

/** Pedir outro código, depois da espera que o servidor exige. */
function Resend({ access }: { access: AccessState }) {
  const { resendIn, busy, resend } = access;
  if (resendIn === 0) return <TextLink title="Reenviar código" disabled={busy} onPress={resend} />;
  return (
    <Text color="textMuted">
      Reenviar em {Math.floor(resendIn / 60)}:{String(resendIn % 60).padStart(2, '0')}
    </Text>
  );
}

/** O fim do cadastro, no mesmo app em que a pessoa começou. */
export function ConfirmStep({ access, onGuest }: { access: AccessState; onGuest?: () => void }) {
  return (
    <>
      <StepHead title="Digite o código">
        Enviamos 6 dígitos para <Email access={access} />. Se não chegou, veja a caixa de spam.
      </StepHead>
      <CodeField label={CODE_LABEL} value={access.code} onChange={access.setCode} onSubmit={access.confirm} error={access.errors.code} autoFocus />
      <StepActions access={access} title="Confirmar" onPress={access.confirm}>
        <Resend access={access} />
      </StepActions>
      {onGuest ? <TextLink title="Continuar sem conta por enquanto" disabled={access.busy} onPress={onGuest} /> : null}
    </>
  );
}

export function ForgotStep({ access }: { access: AccessState }) {
  return (
    <>
      <StepHead title="Esqueceu a senha?">Enviaremos um código para você criar uma senha nova.</StepHead>
      <EmailField access={access} onSubmit={access.requestReset} />
      <StepActions access={access} title="Enviar código" onPress={access.requestReset} />
    </>
  );
}

export function ResetStep({ access }: { access: AccessState }) {
  return (
    <>
      <StepHead title="Crie uma senha nova">
        Se <Email access={access} /> tiver uma conta, o código chega em instantes.
      </StepHead>
      <CodeField label={CODE_LABEL} value={access.code} onChange={access.setCode} error={access.errors.code} autoFocus />
      <PasswordField access={access} creating="Senha nova" onSubmit={access.reset} />
      <StepActions access={access} title="Trocar e entrar" onPress={access.reset}>
        <Resend access={access} />
      </StepActions>
    </>
  );
}
