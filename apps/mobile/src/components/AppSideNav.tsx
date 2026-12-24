import { HitaruLogo, SideNav, Text, makeStyles } from '@hitaru/ui';
import { router, usePathname, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useWideLayout } from '@/shared/useWideLayout';
import { TABS, isFocusRoute, tabOf, tabPath } from './tabs';

/** Volta às abas fechando o que estiver aberto por cima delas. */
function openTab(key: string) {
  const href = tabPath(key) as Href;
  if (router.canDismiss()) router.dismissTo(href);
  else router.navigate(href);
}

/** Navegação lateral das telas largas; fica visível também nas telas de detalhe. */
export function AppSideNav() {
  const styles = useStyles();
  const { top, left } = useSafeAreaInsets();
  const pathname = usePathname();
  const wide = useWideLayout();
  const current = tabOf(pathname);
  // Numa tela de detalhe, o destaque continua na aba de onde ela foi aberta.
  const [last, setLast] = useState(current ?? 'index');
  if (current && current !== last) setLast(current);

  if (!wide || isFocusRoute(pathname)) return null;
  return (
    <SideNav
      items={TABS}
      activeKey={current ?? last}
      onSelect={openTab}
      topInset={top}
      leftInset={left}
      header={
        <View style={styles.brand}>
          <HitaruLogo size={36} />
          <Text variant="heading">Hitaru</Text>
        </View>
      }
    />
  );
}

const useStyles = makeStyles((t) => ({
  brand: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3) },
}));
