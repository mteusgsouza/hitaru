import type { NextTraining } from '@hitaru/core';
import { Card, Icon, ListItem, Text, makeStyles, type IconName } from '@hitaru/ui';
import { View } from 'react-native';
import { openScreen } from '@/navigation/openScreen';
import { formatDay } from '@/shared/format';

const write = () => openScreen({ pathname: '/study', params: { mode: 'writing' } });
const explore = () => openScreen('/explore');

/** `canWrite`: algum deck já usa o modo de escrita. */
export function Shortcuts({ canWrite }: { canWrite: boolean }) {
  const styles = useStyles();
  return (
    <>
      <View style={styles.row}>
        <Shortcut icon="pencil" title="Escrever kanji" hint={canWrite ? 'Traço a traço' : 'Escolha um deck'} onPress={canWrite ? write : explore} />
        <Shortcut icon="immersion" title="Registrar imersão" hint="O que você viu hoje" onPress={() => openScreen('/entry/form')} />
      </View>
      <ListItem glyph="辞" title="Dicionário" meta="Busque em japonês ou em português" onPress={() => openScreen('/dictionary')} />
      <ListItem glyph="試" title="JLPT" meta="Seu preparo, plano do dia e simulado" onPress={() => openScreen('/jlpt')} />
    </>
  );
}

interface ShortcutProps {
  icon: IconName;
  title: string;
  hint: string;
  onPress?: () => void;
}

function Shortcut({ icon, title, hint, onPress }: ShortcutProps) {
  const styles = useStyles();
  return (
    <View style={styles.cell}>
      <Card fill onPress={onPress} padding={14} style={styles.shortcut}>
        <Icon name={icon} color="link" />
        <Text weight="semibold">{title}</Text>
        <Text variant="caption" color="textMuted">
          {hint}
        </Text>
      </Card>
    </View>
  );
}

function whenLabel(at: Date, now: Date): string {
  const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
  const sameDay = at.toDateString() === now.toDateString();
  return `${sameDay ? 'hoje' : formatDay(at).toLowerCase()}, ${time}`;
}

export function NextTrainingCard({ next, now }: { next: NextTraining | null; now: Date }) {
  const styles = useStyles();
  return (
    <Card onPress={() => openScreen('/schedule')} padding={14} style={styles.next}>
      <Icon name="bell" size={20} color="textMuted" />
      <Text style={styles.nextText}>
        {next ? `Próximo treino: ${whenLabel(next.at, now)} · ${next.plan.name}` : 'Planeje seus treinos na agenda'}
      </Text>
    </Card>
  );
}

const useStyles = makeStyles((t) => ({
  row: { flexDirection: 'row', gap: t.spacing(3) },
  cell: { flex: 1 },
  shortcut: { gap: t.spacing(2), minHeight: 92 },
  next: { flexDirection: 'row', alignItems: 'center', gap: t.spacing(3), borderStyle: 'dashed', borderColor: t.colors.borderStrong },
  nextText: { flex: 1 },
}));
