import { createAnkiCodec } from '@hitaru/anki-io';
import { openExpoSqlite } from '@hitaru/anki-io/expo';
import { BundledCatalog, BundledDictionary, LayeredCatalog } from '@hitaru/core';
import { FakeSentenceCorrector } from '@hitaru/core/testing';
import { createSqliteRepositories } from '@hitaru/db';
import { openExpoDatabase } from '@hitaru/db/expo';
import { bundledHandwriting } from '@hitaru/handwriting';
import { jmdictWords } from '@hitaru/jmdict';
import { FsrsScheduler } from '@hitaru/srs-fsrs';
import { randomUUID } from 'expo-crypto';
import { createAnkiClient } from './ankiClient';
import { createCloud } from './cloud';
import type { Adapters } from './adapters';
import { fileExchange } from './fileExchange';
import { createOnlineDictionary } from './onlineDictionary';
import { createReminderScheduler } from './reminders';
import { reportPrinter } from './reportPrinter';
import { dictionaryWords, seedCatalog } from './seed/catalog';
import { createSpeechRecognizer } from './speechRecognizer';
import { createSpeechSynthesizer } from './speechSynthesizer';

async function build(): Promise<Adapters> {
  const cloud = createCloud();
  const official = seedCatalog();
  return {
    ...(await createSqliteRepositories(await openExpoDatabase())),
    dictionary: new BundledDictionary(() => official, dictionaryWords, jmdictWords),
    onlineDictionary: createOnlineDictionary(),
    // Provisória, em memória: a correção de frases (IA).
    corrector: new FakeSentenceCorrector(),
    catalog: new LayeredCatalog(new BundledCatalog(official), cloud?.catalog ?? null),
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
