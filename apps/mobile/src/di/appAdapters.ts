import { createAnkiCodec } from '@hitaru/anki-io';
import { openExpoSqlite } from '@hitaru/anki-io/expo';
import { FakeCatalog, FakeDictionary, FakeReminderScheduler, FakeSentenceCorrector } from '@hitaru/core/testing';
import { createSqliteRepositories } from '@hitaru/db';
import { openExpoDatabase } from '@hitaru/db/expo';
import { bundledHandwriting } from '@hitaru/handwriting';
import { FsrsScheduler } from '@hitaru/srs-fsrs';
import { randomUUID } from 'expo-crypto';
import { createAnkiClient } from './ankiClient';
import { createCloud } from './cloud';
import type { Adapters } from './container';
import { fileExchange } from './fileExchange';
import { seedCatalog } from './seed/catalog';
import { createSpeechRecognizer } from './speechRecognizer';

async function build(): Promise<Adapters> {
  return {
    ...(await createSqliteRepositories(await openExpoDatabase())),
    // Provisórios, em memória, até o catálogo remoto (08b) e as notificações (08c) existirem.
    // Dicionário (JMdict) e correção de frases (IA) ainda não têm adaptador real.
    dictionary: new FakeDictionary(),
    corrector: new FakeSentenceCorrector(),
    catalog: new FakeCatalog(seedCatalog()),
    reminders: new FakeReminderScheduler(),
    handwriting: bundledHandwriting,
    speech: await createSpeechRecognizer(),
    ankiCodec: createAnkiCodec(openExpoSqlite),
    ankiClient: createAnkiClient(),
    files: fileExchange,
    cloud: createCloud(),
    scheduler: await FsrsScheduler.create(),
    ids: { next: randomUUID },
  };
}

let adapters: Promise<Adapters> | null = null;

/** Adaptadores do app. O banco é aberto uma única vez, mesmo que o efeito rode de novo. */
export function createAppAdapters(): Promise<Adapters> {
  adapters ??= build().catch((error: unknown) => {
    adapters = null;
    throw error;
  });
  return adapters;
}
