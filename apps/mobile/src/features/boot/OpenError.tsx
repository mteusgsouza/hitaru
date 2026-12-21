import { Button } from '@hitaru/ui';
import { Platform } from 'react-native';
import { BootMessage } from './BootMessage';

export function OpenError() {
  const reload =
    Platform.OS === 'web' ? (
      <Button title="Tentar de novo" variant="accent" onPress={() => window.location.reload()} />
    ) : undefined;
  return (
    <BootMessage
      title="Não foi possível abrir seus dados"
      message="Feche outras abas ou janelas do Hitaru e abra o app novamente."
      action={reload}
    />
  );
}
