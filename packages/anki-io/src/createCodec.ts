import { systemClock, type AnkiPackageCodec, type Clock } from '@hitaru/core';
import type { OpenSqlite } from './engine';
import { readPackage } from './readPackage';
import { writePackage } from './writePackage';

/** Lê `.apkg` de qualquer versão do Anki e grava no formato que todas entendem. */
export const createAnkiCodec = (open: OpenSqlite, clock: Clock = systemClock): AnkiPackageCodec => ({
  read: (bytes) => readPackage(bytes, open),
  write: (pkg) => writePackage(pkg, open, clock.now()),
});
