import { StepTransition, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { WIDE_LAYOUT } from '@/shared/useWideLayout';
import { SheetLayout, SplitLayout } from './AccessLayout';
import { ConfirmStep, ForgotStep, ResetStep } from './CodeSteps';
import { SignInStep } from './SignInStep';
import { SignUpStep } from './SignUpStep';
import { useAccess, type AccessState } from './useAccess';
import { useSize } from './useSize';
import type { AccessStep } from './useSteps';
import { useSun } from './useSun';
import { WelcomePanel, WelcomeStep } from './WelcomeStep';

interface AccessScreenProps {
  onSignedIn: () => void | Promise<void>;
  initial?: AccessStep;
  /** O aparelho tem progresso feito sem conta, que vai junto. */
  carriesProgress?: boolean;
  /** Ausente = não dá para usar sem conta. */
  onGuest?: () => void;
  /** "Voltar" no primeiro passo. */
  onExit?: () => void;
  /** A pessoa entrou e a tela está saindo: o sol some no mar. */
  leaving?: boolean;
}

/** Entrar, criar conta e recuperar a senha: uma tarefa por tela. */
export function AccessScreen({ onSignedIn, initial, carriesProgress = false, onGuest, onExit, leaving = false }: AccessScreenProps) {
  const styles = useStyles();
  const access = useAccess(onSignedIn, initial);
  const { size, onLayout } = useSize();
  const { step, position, back } = access;
  const sun = useSun(step, leaving);
  const wide = size.width >= WIDE_LAYOUT;
  const Layout = wide ? SplitLayout : SheetLayout;
  return (
    <View style={{ flex: 1 }} onLayout={onLayout}>
      {step === 'welcome' && !wide ? (
        <WelcomeStep access={access} onGuest={onGuest} size={size} {...sun} />
      ) : (
        <Layout size={size} {...sun} onBack={position > 0 ? back : onExit}>
          <StepTransition step={step} position={position} style={styles.step}>
            <Step access={access} carriesProgress={carriesProgress} onGuest={onGuest} />
          </StepTransition>
        </Layout>
      )}
    </View>
  );
}

function Step({ access, carriesProgress, onGuest }: { access: AccessState; carriesProgress: boolean; onGuest?: () => void }) {
  switch (access.step) {
    case 'welcome':
      return <WelcomePanel access={access} onGuest={onGuest} />;
    case 'signUp':
      return <SignUpStep access={access} carriesProgress={carriesProgress} />;
    case 'confirm':
      return <ConfirmStep access={access} onGuest={onGuest} />;
    case 'signIn':
      return <SignInStep access={access} />;
    case 'forgot':
      return <ForgotStep access={access} />;
    case 'reset':
      return <ResetStep access={access} />;
  }
}

const useStyles = makeStyles((t) => ({ step: { gap: t.spacing(4) } }));
