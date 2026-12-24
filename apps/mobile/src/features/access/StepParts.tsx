import { Text, TextField, makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { ActionRow } from '@/components/ActionRow';
import type { AccessState } from './useAccess';

export function StepHead({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.head}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
      <Text color="textMuted">{children}</Text>
    </View>
  );
}

interface StepActionsProps {
  access: AccessState;
  title: string;
  onPress: () => void;
  children?: ReactNode;
}

export function StepActions({ access, ...rest }: StepActionsProps) {
  return <ActionRow busy={access.busy} error={access.errors.form} {...rest} />;
}

export function EmailField({ access, onSubmit }: { access: AccessState; onSubmit?: () => void }) {
  return (
    <TextField label="E-mail" labelInside value={access.email} onChangeText={access.setEmail} error={access.errors.email}
      keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" onSubmitEditing={onSubmit} />
  );
}

export function PasswordField({ access, creating, onSubmit }: { access: AccessState; creating?: string; onSubmit: () => void }) {
  return (
    <TextField label={creating ?? 'Senha'} labelInside value={access.password} onChangeText={access.setPassword}
      error={access.errors.password} hint={creating ? 'Mínimo de 8 caracteres' : undefined} secureTextEntry autoCapitalize="none"
      autoComplete={creating ? 'new-password' : 'current-password'} onSubmitEditing={onSubmit} />
  );
}

const useStyles = makeStyles((t) => ({
  head: { gap: t.spacing(1.5) },
}));
