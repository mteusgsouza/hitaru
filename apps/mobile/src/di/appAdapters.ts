import { createAnkiCodec } from '@hitaru/anki-io';
import { openExpoSqlite } from '@hitaru/anki-io/expo';
import { BundledCatalog, LayeredCatalog } from '@hitaru/core';
import { FakeDictionary, FakeSentenceCorrector } from '@hitaru/core/testing';
import { createSqliteRepositories } from '@hitaru/db';
import { openExpoDatabase } from '@hitaru/db/expo';
import { bundledHandwriting } from '@hitaru/handwriting';
import { FsrsScheduler } from '@hitaru/srs-fsrs';
import { randomUUID } from 'expo-crypto';
import { createAnkiClient } from './ankiClient';
import { createCloud } from './cloud';
import type { Adapters } from './adapters';
import { fileExchange } from './fileExchange';
import { createReminderScheduler } from './reminders';
import { reportPrinter } from './reportPrinter';
import { seedCatalog } from './seed/catalog';
import { createSpeechRecognizer } from './speechRecognizer';
import { createSpeechSynthesizer } from './speechSynthesizer';

async function build(): Promise<Adapters> {
  const cloud = createCloud();
  return {
    ...(await createSqliteRepositories(await openExpoDatabase())),
    // Provisórios, em memória: dicionário (JMdict) e correção de frases (IA).
    dictionary: new FakeDictionary(),
    corrector: new FakeSentenceCorrector(),
    catalog: new LayeredCatalog(new BundledCatalog(seedCatalog()), cloud?.catalog ?? null),
    reminders: createReminderScheduler(),
    handwriting: bundledHandwriting,
    speech: await createSpeechRecognizer(),
    voice: createSpeechSynthesizer(),
    ankiCodec: createAnkiCodec(openExpoSqlite),
    ankiClient: createAnkiClient(),
    files: fileExchange,
    printer: reportPrinter,
    cloud,
    // Só para testar no desenvolvimento local: o app, o desktop e o site pedem conta.
    guestAccess: __DEV__,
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
