import type { AnkiLinkRepository } from '../../anki/links';
import type { CardRepository, NoteRepository } from '../../cards/CardRepository';
import type { DeckRepository } from '../../decks/DeckRepository';
import type {
  ChallengeRepository,
  ImmersionRepository,
  ImmersionSettingsRepository,
  PhraseRepository,
} from '../../immersion/repositories';
import type { MockExamRepository } from '../../jlpt/MockExam';
import type { GoalRepository, LearnerProfileRepository } from '../../profile/repositories';
import type { ReviewLogRepository } from '../../review/ReviewLog';
import type { StudySettingsRepository } from '../../review/studySettings';
import type { UnitOfWork } from '../../shared/UnitOfWork';
import type { ReminderSettingsRepository, TrainingPlanRepository } from '../../training/ReminderScheduler';

export interface Repositories {
  decks: DeckRepository;
  notes: NoteRepository;
  cards: CardRepository;
  reviewLogs: ReviewLogRepository;
  plans: TrainingPlanRepository;
  reminderSettings: ReminderSettingsRepository;
  immersion: ImmersionRepository;
  phrases: PhraseRepository;
  challenges: ChallengeRepository;
  settings: ImmersionSettingsRepository;
  goals: GoalRepository;
  learner: LearnerProfileRepository;
  anki: AnkiLinkRepository;
  exams: MockExamRepository;
  studySettings: StudySettingsRepository;
  unitOfWork: UnitOfWork;
}

/** Cria repositórios vazios; é chamada uma vez por teste. */
export type MakeRepositories = () => Promise<Repositories>;
