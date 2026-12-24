import { Text } from '@hitaru/ui';
import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { BackHeader } from '@/components/Headers';
import { Screen } from '@/components/Screen';
import { useServices } from '@/di/ServicesProvider';
import { DayDetail } from '@/features/progress/DayDetail';
import { dayOfParam } from '@/shared/reportText';

export default function DayScreen() {
  const { date } = useLocalSearchParams<{ date: string }>();
  const { clock } = useServices();
  const day = useMemo(() => dayOfParam(date), [date]);
  return (
    <Screen edges={['top', 'bottom']}>
      <BackHeader />
      {day ? <DayDetail date={day} now={clock.now()} /> : <Text color="accent">Esta data não existe.</Text>}
    </Screen>
  );
}
