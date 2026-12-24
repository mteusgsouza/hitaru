import { Children, isValidElement, useEffect, useState, type ReactNode } from 'react';
import { DURATIONS } from './motions';
import { Reveal } from './Reveal';

/** Espera entre um item e o seguinte, em ms. */
const STEP = 30;
/** Daí em diante todos entram juntos: numa lista longa, o fim não pode ficar esperando. */
const LAST_PLACE = 8;

/**
 * Itens de uma lista que sobem um depois do outro. Só os que acabaram de chegar se mexem: os que já estavam na tela
 * ficam parados. Para a lista inteira entrar de novo (ex.: outro filtro), troque a `key`.
 */
export function Cascade({ children }: { children: ReactNode }) {
  const items = Children.toArray(children).filter(isValidElement);
  const places = useArrivals(items.map((item) => String(item.key)));
  return items.map((item) => {
    const place = places.indexOf(String(item.key));
    return (
      <Reveal key={item.key} motion={place < 0 ? null : 'rise'} delay={Math.min(place, LAST_PLACE) * STEP}>
        {item}
      </Reveal>
    );
  });
}

/** As chaves que chegaram agora, em ordem. */
function useArrivals(keys: string[]): string[] {
  const [seen, setSeen] = useState({ keys, arrived: keys });
  if (keys.join() !== seen.keys.join()) setSeen({ keys, arrived: keys.filter((key) => !seen.keys.includes(key)) });
  const { arrived } = seen;

  // Terminada, a animação sai do estilo: na web ela recomeçaria toda vez que a tela reaparecesse.
  useEffect(() => {
    if (arrived.length === 0) return;
    const timer = setTimeout(() => setSeen((now) => ({ ...now, arrived: [] })), LAST_PLACE * STEP + DURATIONS.enter);
    return () => clearTimeout(timer);
  }, [arrived]);
  return arrived;
}
