import { HitaruLogo, Text, makeStyles } from '@hitaru/ui';
import { View } from 'react-native';
import { AccountForm } from '@/features/account/AccountForm';
import type { AccountFormState } from '@/features/account/useAccountForm';

export function AccountStep({ form }: { form: AccountFormState }) {
  const styles = useStyles();
  return (
    <>
      <View style={styles.brand}>
        <HitaruLogo size={72} />
        <Text variant="title" accessibilityRole="header">
          Hitaru
        </Text>
        <Text color="textMuted">Mergulhe no japonês.</Text>
      </View>
      <AccountForm form={form} />
    </>
  );
}

const useStyles = makeStyles((t) => ({
  brand: { alignItems: 'center', gap: t.spacing(2), paddingTop: t.spacing(2) },
}));
