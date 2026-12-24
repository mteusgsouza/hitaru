import { Pressable, View } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { Icon } from './Icon';
import type { IconName } from './icons';
import { Text } from './Text';

export interface TabItem {
  key: string;
  label: string;
  icon: IconName;
}

export interface TabBarProps {
  items: readonly TabItem[];
  activeKey: string;
  onSelect: (key: string) => void;
  /** Área segura inferior (home indicator). */
  bottomInset?: number;
}

const useStyles = makeStyles((t) => ({
  bar: {
    flexDirection: 'row',
    paddingTop: t.spacing(2),
    paddingHorizontal: t.spacing(2),
    backgroundColor: t.colors.surface,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  label: { fontSize: 11, lineHeight: 14 },
  item: { flex: 1, minHeight: 48, alignItems: 'center', justifyContent: 'center', gap: t.spacing(1) },
}));

/** Barra de abas sem dependência de roteador: quem usa decide o que `onSelect` faz. */
export function TabBar({ items, activeKey, onSelect, bottomInset = 0 }: TabBarProps) {
  const styles = useStyles();
  return (
    <View accessibilityRole="tablist" style={[styles.bar, { paddingBottom: Math.max(8, bottomInset) }]}>
      {items.map((item) => {
        const selected = item.key === activeKey;
        const color = selected ? 'accent' : 'textMuted';
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            onPress={() => onSelect(item.key)}
            style={dimOnPress(styles.item)}
          >
            <Icon name={item.icon} color={color} />
            <Text variant="caption" weight={selected ? 'bold' : 'medium'} color={color} numberOfLines={1} style={styles.label}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
