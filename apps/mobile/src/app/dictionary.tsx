import { useLocalSearchParams } from 'expo-router';
import { DictionarySearch } from '@/features/dictionary/DictionarySearch';

export default function DictionaryScreen() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  return <DictionarySearch initial={q} />;
}
