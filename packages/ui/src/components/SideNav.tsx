import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { dimOnPress } from '../motion/PressableScale';
import { makeStyles } from '../theme/makeStyles';
import { Icon } from './Icon';
import type { TabBarProps } from './TabBar';
import { Text } from './Text';

export interface SideNavProps extends Omit<TabBarProps, 'bottomInset'> {
  /** Marca, no topo. */
  header?: ReactNode;
  /** Áreas seguras (tablet deitado). */
  topInset?: number;
  leftInset?: number;
}

const useStyles = makeStyles((t) => ({
  nav: {
    width: 232,
    gap: t.spacing(1),
    paddingHorizontal: t.spacing(3),
    paddingVertical: t.spacing(5),
    backgroundColor: t.colors.surface,
    borderRightWidth: 1,
    borderRightColor: t.colors.border,
  },
  header: { paddingHorizontal: t.spacing(3), paddingBottom: t.spacing(5) },
  item: {
    minHeight: t.hitSlop,
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.spacing(3),
    paddingHorizontal: t.spacing(3),
    borderRadius: t.radii.md,
  },
  selected: { backgroundColor: t.colors.accentSoft },
}));

/** A mesma navegação do `TabBar`, em coluna, para telas largas. */
export function SideNav({ items, activeKey, onSelect, header, topInset = 0, leftInset = 0 }: SideNavProps) {
  const styles = useStyles();
  return (
    <View accessibilityRole="tablist" style={[styles.nav, { marginTop: topInset, marginLeft: leftInset }]}>
      {header ? <View style={styles.header}>{header}</View> : null}
      {items.map((item) => {
        const selected = item.key === activeKey;
        const color = selected ? 'onAccentSoft' : 'textMuted';
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            aria-selected={selected}
            onPress={() => onSelect(item.key)}
            style={dimOnPress([styles.item, selected && styles.selected])}
          >
            <Icon name={item.icon} color={color} />
            <Text variant="label" weight={selected ? 'bold' : undefined} color={color}>
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
