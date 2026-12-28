import { initialSchema } from './001_initial';
import { immersionSchema } from './002_immersion';
import { challengesSchema } from './003_challenges';
import { profileSchema } from './004_profile';
import { examsSchema } from './005_exams';
import { ankiSchema } from './006_anki';
import { syncSchema } from './007_sync';
import { remindersSchema } from './008_reminders';
import { examDurationSchema } from './009_exam_duration';
import { syncShelfSchema } from './010_sync_shelf';
import { studySettingsSchema } from './011_study_settings';
import { liveChatSchema } from './012_live_chat';

/**
 * Um arquivo por versão: a posição na lista é a versão do schema.
 * Nunca edite uma migração já publicada; acrescente a próxima.
 */
export const MIGRATIONS: readonly string[] = [
  initialSchema,
  immersionSchema,
  challengesSchema,
  profileSchema,
  examsSchema,
  ankiSchema,
  syncSchema,
  remindersSchema,
  examDurationSchema,
  syncShelfSchema,
  studySettingsSchema,
  liveChatSchema,
];
