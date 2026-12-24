import { IconButton, Text, dimOnPress, makeStyles } from '@hitaru/ui';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

export function BackHeader({ trailing }: { trailing?: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <IconButton icon="back" label="Voltar" onPress={goBack} />
      {trailing}
    </View>
  );
}

interface SectionHeaderProps {
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, actionLabel, onAction }: SectionHeaderProps) {
  const styles = useStyles();
  return (
    <View style={styles.row}>
      <Text variant="heading" accessibilityRole="header">
        {title}
      </Text>
      {actionLabel ? (
        <Pressable accessibilityRole="link" onPress={onAction} hitSlop={10} style={dimOnPress()}>
          <Text variant="caption" weight="semibold" color="link">
            {actionLabel}
          </Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles(() => ({
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
}));
