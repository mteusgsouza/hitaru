import type { DictionaryEntry } from '@hitaru/core';
import { Cascade, EmptyState, Reveal, Text, TextField, TextLink } from '@hitaru/ui';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { ScreenStatus } from '@/components/ScreenStatus';
import { Section } from '@/components/Section';
import { openScreen } from '@/navigation/openScreen';
import { EntryCard } from './EntryCard';
import { useDictionary } from './useDictionary';

/** O maior texto que o servidor aceita. */
const MAX_LENGTH = 60;

/** `initial`: a palavra que já vem buscada. */
export function DictionarySearch({ initial }: { initial?: string }) {
  const { text, setText, entries, similar, shownFor, searching, offline, error } = useDictionary(initial);

  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader />
      <Text variant="title" accessibilityRole="header">
        Dicionário
      </Text>
      <TextField label="Buscar palavra" hideLabel icon="search" placeholder="食べる, taberu ou comer" value={text} onChangeText={setText}
        autoCapitalize="none" autoCorrect={false} maxLength={MAX_LENGTH} returnKeyType="search" />
      {error ? <Text color="accent">{error}</Text> : null}
      {entries.length + similar.length === 0 ? <NoEntries searched={shownFor !== ''} searching={searching} offline={offline} /> : null}
      {/* Cada busca traz a lista de novo; o que chega da internet entra no fim, sem mexer no resto. */}
      <Entries key={shownFor} entries={entries} openSingle={!searching} onSearch={setText} />
      {similar.length > 0 ? (
        <Section title="Você quis dizer…">
          <Text color="textMuted">
            {`${offline ? 'Sem acesso ao dicionário completo agora' : `Não achamos “${shownFor}”`}. Estas palavras são parecidas:`}
          </Text>
          <Entries key={shownFor} entries={similar} openSingle={false} onSearch={setText} />
        </Section>
      ) : null}
      {entries.length > 0 ? <Progress searching={searching} offline={offline} /> : null}
      {entries.length + similar.length > 0 ? <Source /> : null}
    </Screen>
  );
}

interface EntriesProps {
  entries: DictionaryEntry[];
  /** Uma palavra só já vem aberta. */
  openSingle: boolean;
  onSearch: (word: string) => void;
}

function Entries({ entries, openSingle, onSearch }: EntriesProps) {
  return (
    <Cascade>
      {entries.map((entry) => (
        <EntryCard key={`${entry.expression}/${entry.reading}`} entry={entry} onSearch={onSearch}
          openByDefault={openSingle && entries.length === 1} />
      ))}
    </Cascade>
  );
}

function NoEntries({ searched, searching, offline }: { searched: boolean; searching: boolean; offline: boolean }) {
  if (searched && searching) return <ScreenStatus />;
  return (
    <Reveal key={String(searched)}>
      {searched ? (
        <EmptyState glyph="無" title="Nada encontrado" message={offline
          ? 'Sem acesso ao dicionário completo agora, e esta palavra não está entre as que já vêm no app.'
          : 'Confira a escrita ou tente em japonês.'} />
      ) : (
        <EmptyState glyph="辞" title="Procure uma palavra"
          message="Escreva em japonês, em letras latinas ou em português. Com internet, vêm também mais palavras e sentidos em inglês." />
      )}
    </Reveal>
  );
}

/** Embaixo da lista: em cima, o aviso empurraria as palavras ao aparecer. */
function Progress({ searching, offline }: { searching: boolean; offline: boolean }) {
  if (!searching && !offline) return null;
  return (
    <Reveal key={String(offline)}>
      <Text variant="caption" color="textMuted" accessibilityLiveRegion="polite">
        {offline ? 'Sem acesso ao dicionário completo agora. Estas palavras já vêm no app.' : 'Buscando mais palavras…'}
      </Text>
    </Reveal>
  );
}

/** A licença do JMdict pede o crédito em cada tela que mostra os dados dele. */
function Source() {
  return (
    <Reveal>
      <Text variant="caption" color="textMuted">
        Inclui palavras do dicionário JMdict (EDRDG), Creative Commons BY-SA 4.0. Busca na internet: Jisho.org.
      </Text>
      <TextLink title="Ver créditos" onPress={() => openScreen('/credits')} />
    </Reveal>
  );
}
