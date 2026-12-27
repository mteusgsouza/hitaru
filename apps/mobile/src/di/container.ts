import {
  AddCatalogDeck,
  AddStudyMode,
  SaveDeck,
  DeleteDeck,
  SaveNote,
  DeleteNote,
  GetDeckNotes,
  DeleteEntry,
  DeletePhrase,
  GetJlptDashboard,
  StartMockExam,
  SubmitMockExam,
  AnswerCard,
  CapturePhrase,
  CreateDeckFromEntry,
  GetEntryDetail,
  GetWeeklyChallenge,
  GetWeeklyImmersion,
  LogImmersion,
  SetImmersionSettings,
  SubmitChallengeSentence,
  ForkDeck,
  GetAgenda,
  GetDeckDetail,
  GetDeckOverviews,
  GetStudyQueue,
  GetStudySession,
  GetTodaySummary,
  SearchCatalog,
  SearchDictionary,
  SetNewCardScope,
  GetStudySettings,
  SetStudySettings,
  CompleteOnboarding,
  EstimateJlptReadiness,
  GetEvolution,
  GetStudyReport,
  GetStudyCalendar,
  GetDayActivity,
  ExportStudyReport,
  GetLearnerProfile,
  GetProfileSummary,
  SetGoals,
  PreviewAnkiImport,
  ImportAnkiPackage,
  ExportAnkiDeck,
  SyncAnkiDeck,
  systemClock,
  type Clock,
} from '@hitaru/core';
import { CSV_LABELS } from '@/shared/activityLabels';
import type { Adapters } from './adapters';
import { accountServices, communityServices, reminderServices } from './cloudServices';

/**
 * Composition root: o ÚNICO lugar que conhece todas as implementações.
 * Telas pedem casos de uso via useServices(), nunca instanciam repositórios.
 */
export function createServices(adapters: Adapters, clock: Clock = systemClock) {
  const deps = { ...adapters, clock };
  const overviews = new GetDeckOverviews(deps);
  const getWeeklyChallenge = new GetWeeklyChallenge(deps);
  return {
    ...immersionServices(deps),
    ...profileServices(deps),
    ...jlptServices(deps, overviews),
    ...reportServices(deps),
    ...ankiServices(deps),
    ...accountServices(deps),
    ...communityServices(deps),
    ...reminderServices(deps, getWeeklyChallenge),
    ...editingServices(deps),
    getWeeklyChallenge,
    submitChallengeSentence: new SubmitChallengeSentence({ ...deps, challenge: getWeeklyChallenge }),
    addCatalogDeck: new AddCatalogDeck(deps),
    addStudyMode: new AddStudyMode(deps),
    forkDeck: new ForkDeck(deps),
    getStudyQueue: new GetStudyQueue(deps),
    getStudySession: new GetStudySession(deps),
    answerCard: new AnswerCard(deps),
    searchCatalog: new SearchCatalog(deps),
    searchDictionary: new SearchDictionary(deps),
    setNewCardScope: new SetNewCardScope(deps),
    getStudySettings: new GetStudySettings(deps),
    setStudySettings: new SetStudySettings(deps),
    getDeckOverviews: overviews,
    getDeckDetail: new GetDeckDetail({ ...deps, overviews }),
    getTodaySummary: new GetTodaySummary({ ...deps, overviews }),
    getAgenda: new GetAgenda(deps),
    scheduler: adapters.scheduler,
    handwriting: adapters.handwriting,
    speech: adapters.speech,
    voice: adapters.voice,
    dictionary: adapters.dictionary,
    ids: adapters.ids,
    clock,
  };
}

function editingServices(deps: Adapters & { clock: Clock }) {
  return {
    getDeckNotes: new GetDeckNotes(deps),
    saveDeck: new SaveDeck(deps),
    deleteDeck: new DeleteDeck(deps),
    saveNote: new SaveNote(deps),
    deleteNote: new DeleteNote(deps),
  };
}

function immersionServices(deps: Adapters & { clock: Clock }) {
  return {
    logImmersion: new LogImmersion(deps),
    capturePhrase: new CapturePhrase(deps),
    deleteEntry: new DeleteEntry(deps),
    deletePhrase: new DeletePhrase(deps),
    createDeckFromEntry: new CreateDeckFromEntry(deps),
    getEntryDetail: new GetEntryDetail(deps),
    getWeeklyImmersion: new GetWeeklyImmersion(deps),
    setImmersionSettings: new SetImmersionSettings(deps),
  };
}

function profileServices(deps: Adapters & { clock: Clock }) {
  const estimate = new EstimateJlptReadiness(deps);
  const weekly = new GetWeeklyImmersion(deps);
  return {
    completeOnboarding: new CompleteOnboarding(deps),
    getLearnerProfile: new GetLearnerProfile(deps),
    getProfileSummary: new GetProfileSummary({ ...deps, estimate, weekly }),
    getEvolution: new GetEvolution(deps),
    setGoals: new SetGoals(deps),
  };
}

function reportServices(deps: Adapters & { clock: Clock }) {
  return {
    getStudyReport: new GetStudyReport(deps),
    getStudyCalendar: new GetStudyCalendar(deps),
    getDayActivity: new GetDayActivity({ ...deps, agenda: new GetAgenda(deps) }),
    exportStudyReport: new ExportStudyReport({ ...deps, csvLabels: CSV_LABELS }),
  };
}

function jlptServices(deps: Adapters & { clock: Clock }, overviews: GetDeckOverviews) {
  const estimate = new EstimateJlptReadiness(deps);
  return {
    getJlptDashboard: new GetJlptDashboard({ ...deps, estimate, overviews }),
    startMockExam: new StartMockExam(deps),
    submitMockExam: new SubmitMockExam(deps),
  };
}

function ankiServices(deps: Adapters & { clock: Clock }) {
  return {
    previewAnkiImport: new PreviewAnkiImport(deps),
    importAnkiPackage: new ImportAnkiPackage(deps),
    exportAnkiDeck: new ExportAnkiDeck(deps),
    syncAnkiDeck: new SyncAnkiDeck(deps),
    /** Com qual Anki este aparelho sincroniza. */
    ankiApp: deps.ankiClient?.app ?? null,
    files: deps.files,
  };
}

export type Services = ReturnType<typeof createServices>;
