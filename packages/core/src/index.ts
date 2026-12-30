// Shared
export * from './shared/ids';
export * from './shared/clock';
export * from './shared/week';
export * from './shared/errors';
export * from './shared/typed';
export type * from './shared/UnitOfWork';

// Domínio
export * from './decks/Deck';
export * from './decks/deckFactory';
export type * from './decks/DeckRepository';
export * from './cards/Card';
export type * from './cards/Note';
export type * from './cards/CardRepository';
export * from './review/Rating';
export * from './review/SrsState';
export type * from './review/ReviewLog';
export type * from './review/SrsScheduler';
export * from './catalog/CatalogGateway';
export * from './catalog/BundledCatalog';
export * from './catalog/LayeredCatalog';
export { MAX_AUTHOR_NAME } from './catalog/publishable';
export * from './training/TrainingPlan';
export * from './training/ReminderScheduler';

export * from './immersion/ImmersionEntry';
export * from './immersion/settings';
export * from './immersion/WeeklyChallenge';
export type * from './immersion/CapturedPhrase';
export type * from './immersion/repositories';
export type * from './immersion/SentenceCorrector';

export * from './profile/Goal';
export * from './profile/LearnerProfile';
export * from './profile/SkillEstimate';
export type * from './profile/repositories';
export type { EvolutionPeriod } from './profile/evolution';

export type * from './anki/AnkiPackage';
export type * from './anki/links';
export type * from './anki/ports';
export type { FieldMapping } from './anki/fieldMapping';
export { ankiDay, dateOfAnkiDay } from './anki/days';
export { isDueInSeconds } from './anki/schedule';

export type * from './exercises/HandwritingLibrary';
export type * from './exercises/SpeechRecognizer';
export * from './exercises/SpeechSynthesizer';
export * from './exercises/matchesAnswer';
export * from './exercises/buildSentence';
export * from './exercises/grammarGap';
export * from './exercises/relatedWords';
export * from './exercises/exerciseRating';
export * from './exercises/studyModes';

export * from './dictionary/Dictionary';
export { BundledDictionary } from './dictionary/BundledDictionary';

export * from './jlpt/sections';
export * from './jlpt/MockExam';
export * from './jlpt/dailyPlan';

export * from './review/session';
export * from './review/studySettings';
export * from './progress/DeckOverview';
export * from './progress/streak';

export { ACTIVITY_KINDS, type ActivityKind, type TimeTotals } from './reports/activity';
export type { CsvLabels } from './reports/activityCsv';
export type * from './reports/calendar';
export * from './reports/periods';
export type * from './reports/ReportPrinter';
export type * from './reports/StudyReport';

export type * from './account/AuthGateway';
export * from './account/SocialLogin';
export { MIN_PASSWORD_LENGTH } from './account/credentials';
export type * from './sync/ports';

// Casos de uso
export * from './usecases/GetAgenda';
export * from './usecases/GetDeckDetail';
export * from './usecases/GetDeckOverviews';
export * from './usecases/GetStudySession';
export * from './usecases/GetTodaySummary';
export * from './usecases/SearchCatalog';
export * from './usecases/SearchDictionary';
export * from './usecases/SetNewCardScope';
export { GetStudySettings, SetStudySettings } from './usecases/StudySettings';
export * from './usecases/AddCatalogDeck';
export * from './usecases/UpdateCatalogDeck';
export * from './usecases/AddStudyMode';
export * from './usecases/SaveDeck';
export { DeleteDeck } from './usecases/DeleteDeck';
export * from './usecases/SaveNote';
export * from './usecases/DeleteNote';
export * from './usecases/GetDeckNotes';
export * from './usecases/DeleteEntry';
export * from './usecases/GetJlptDashboard';
export * from './usecases/StartMockExam';
export * from './usecases/SubmitMockExam';
export * from './usecases/AnswerCard';
export * from './usecases/ForkDeck';
export * from './usecases/GetStudyQueue';
export * from './usecases/PublishDeck';
export * from './usecases/GetPublishPreview';
export * from './usecases/ReportDeck';
export * from './usecases/ScheduleTrainingReminders';
export * from './usecases/RefreshReminders';
export * from './usecases/LogImmersion';
export * from './usecases/CapturePhrase';
export * from './usecases/CreateDeckFromEntry';
export * from './usecases/GetEntryDetail';
export * from './usecases/GetWeeklyImmersion';
export * from './usecases/GetWeeklyChallenge';
export * from './usecases/SubmitChallengeSentence';
export * from './usecases/SetImmersionSettings';
export * from './usecases/CompleteOnboarding';
export * from './usecases/EstimateJlptReadiness';
export * from './usecases/GetEvolution';
export * from './usecases/GetProfileSummary';
export * from './usecases/GetStudyReport';
export * from './usecases/GetStudyCalendar';
export * from './usecases/GetDayActivity';
export * from './usecases/ExportStudyReport';
export * from './usecases/SetGoals';
export * from './usecases/PreviewAnkiImport';
export * from './usecases/ImportAnkiPackage';
export * from './usecases/ExportAnkiDeck';
export * from './usecases/SyncAnkiDeck';
export * from './usecases/SyncProgress';
export * from './usecases/account';
export * from './usecases/GetAccess';
export * from './usecases/SocialSignIn';
