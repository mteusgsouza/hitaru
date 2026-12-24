import { makeStyles } from '@hitaru/ui';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { SectionHeader } from './Headers';

/** Título e conteúdo juntos, com respiro antes: os itens ficam mais perto entre si que da seção de cima. */
export function Section({ title, children }: { title: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.root}>
      <SectionHeader title={title} />
      {children}
    </View>
  );
}

const useStyles = makeStyles((t) => ({ root: { gap: t.spacing(3), paddingTop: t.spacing(3) } }));
