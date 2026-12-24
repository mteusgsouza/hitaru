import { AnkiDroidClient } from '@hitaru/anki-io';
import type { AnkiClient } from '@hitaru/core';
import { loadAnkiDroid } from '../../modules/anki-droid';

/** No aparelho: o AnkiDroid, se este build tiver o módulo nativo. No iOS não há como. */
export function createAnkiClient(): AnkiClient | null {
  const bridge = loadAnkiDroid();
  return bridge && new AnkiDroidClient(bridge);
}
