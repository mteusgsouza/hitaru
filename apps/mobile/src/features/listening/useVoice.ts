import { useCallback, useEffect, useRef, useState } from 'react';
import { useServices } from '@/di/ServicesProvider';

/** Fala um texto em japonês. `available` é null enquanto procura uma voz no aparelho. */
export function useVoice(text: string, autoPlay = false) {
  const { voice } = useServices();
  const [available, setAvailable] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);
  const latest = useRef(0);

  const play = useCallback(
    async (slow = false) => {
      const request = ++latest.current;
      setFailed(false);
      // Uma fala interrompida por outra pode terminar em erro: só a última conta.
      await voice.speak(text, { slow }).catch(() => request === latest.current && setFailed(true));
    },
    [voice, text],
  );

  useEffect(() => {
    let active = true;
    void voice.isAvailable().then((found) => {
      if (!active) return;
      setAvailable(found);
      if (found && autoPlay) void play();
    });
    return () => {
      active = false;
      latest.current++;
      voice.stop();
    };
  }, [voice, play, autoPlay]);

  return { available, failed, play };
}
