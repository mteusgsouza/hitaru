import { Button, Surface, Text, makeStyles } from '@hitaru/ui';
import { Linking } from 'react-native';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';

const CREDITS = [
  {
    title: 'Vocabulário e kanji N5 e N4',
    text: 'Seleção de palavras de Jonathan Waller (JLPT Resources), Creative Commons BY. Tradução e adaptação do Hitaru.',
    url: 'https://www.tanos.co.uk/jlpt/',
  },
  {
    title: 'Dicionário',
    text: 'JMdict, do Electronic Dictionary Research and Development Group (EDRDG), Creative Commons BY-SA 4.0. Seleção e tradução para o português do Hitaru, sob a mesma licença.',
    url: 'https://www.edrdg.org/wiki/index.php/JMdict-EDICT_Dictionary_Project',
  },
  {
    title: 'Busca do dicionário na internet',
    text: 'Jisho.org, de Kim Ahlström, Miwa Ahlström e Andrew Plummer.',
    url: 'https://jisho.org/about',
  },
  {
    title: 'Traços dos caracteres',
    text: 'KanjiVG, de Ulrich Apel, Creative Commons BY-SA 3.0.',
    url: 'https://kanjivg.tagaini.net',
  },
];

/** Quem fez o que o app usa. */
export default function CreditsScreen() {
  const styles = useStyles();
  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Créditos
      </Text>
      {CREDITS.map(({ title, text, url }) => (
        <Surface key={url} style={styles.card}>
          <Text weight="semibold">{title}</Text>
          <Text color="textMuted">{text}</Text>
          <Button title="Abrir site" accessibilityLabel={`Abrir site: ${title}`} variant="secondary" onPress={() => void Linking.openURL(url)} />
        </Surface>
      ))}
    </Screen>
  );
}

const useStyles = makeStyles((t) => ({ card: { gap: t.spacing(2) } }));
