import { createAnkiConnect } from '@hitaru/anki-io';
import type { AnkiClient } from '@hitaru/core';

/** No computador, o Anki aberto com o complemento AnkiConnect. */
export const createAnkiClient = (): AnkiClient | null => createAnkiConnect((url, init) => fetch(url, init));
