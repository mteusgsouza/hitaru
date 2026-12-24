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
  PublishDeck,
  UnpublishDeck,
  GetPublishPreview,
  ReportDeck,
  ScheduleTrainingReminders,
  RefreshReminders,
  GetReminderStatus,
  SetReminderSettings,
  RequestPasswordReset,
  ResetPassword,
  DeleteAccount,
  SearchCatalog,
  SetNewCardScope,
  CompleteOnboarding,
  EstimateJlptReadiness,
  GetEvolution,
  GetLearnerProfile,
  GetProfileSummary,
  SetGoals,
  PreviewAnkiImport,
  ImportAnkiPackage,
  ExportAnkiDeck,
  SyncAnkiDeck,
  SyncProgress,
  SignIn,
  SignOut,
  SignUp,
  GetAccountStatus,
  systemClock,
  type Clock,
} from '@hitaru/core';
import type { Adapters } from './adapters';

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
    setNewCardScope: new SetNewCardScope(deps),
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

function reminderServices(deps: Adapters & { clock: Clock }, challenge: GetWeeklyChallenge) {
  const refresh = new RefreshReminders({ ...deps, challenge });
  return {
    refreshReminders: refresh,
    scheduleTraining: new ScheduleTrainingReminders({ ...deps, refresh }),
    getReminderStatus: new GetReminderStatus(deps),
    setReminderSettings: new SetReminderSettings({ ...deps, refresh }),
  };
}

function communityServices(deps: Adapters & { clock: Clock }) {
  return {
    getPublishPreview: new GetPublishPreview(deps),
    publishDeck: new PublishDeck(deps),
    unpublishDeck: new UnpublishDeck(deps),
    reportDeck: new ReportDeck(deps),
  };
}

function accountServices(deps: Adapters & { clock: Clock }) {
  const syncProgress = new SyncProgress(deps);
  const accountDeps = { ...deps, syncProgress };
  return {
    syncProgress,
    signIn: new SignIn(accountDeps),
    signUp: new SignUp(accountDeps),
    signOut: new SignOut(accountDeps),
    requestPasswordReset: new RequestPasswordReset(deps),
    resetPassword: new ResetPassword(accountDeps),
    deleteAccount: new DeleteAccount(accountDeps),
    getAccountStatus: new GetAccountStatus(deps),
    hasAccounts: deps.cloud !== null,
  };
}

export type Services = ReturnType<typeof createServices>;
