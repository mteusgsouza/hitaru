import { DEFAULT_STUDY_SETTINGS, MAX_NEW_PER_DAY, type StudySettings, type StudySettingsRepository } from '../review/studySettings';
import { DomainError } from '../shared/errors';

export interface StudySettingsDeps {
  studySettings: StudySettingsRepository;
}

export class GetStudySettings {
  constructor(private readonly deps: StudySettingsDeps) {}

  execute = async (): Promise<StudySettings> => (await this.deps.studySettings.load()) ?? DEFAULT_STUDY_SETTINGS;
}

export class SetStudySettings {
  constructor(private readonly deps: StudySettingsDeps) {}

  async execute(patch: Partial<StudySettings>): Promise<StudySettings> {
    const next = { ...(await new GetStudySettings(this.deps).execute()), ...patch };
    if (!Number.isInteger(next.newPerDay) || next.newPerDay < 1 || next.newPerDay > MAX_NEW_PER_DAY) {
      throw new DomainError('invalid_limit', `Escolha de 1 a ${MAX_NEW_PER_DAY} cards novos por dia.`);
    }
    await this.deps.studySettings.save(next);
    return next;
  }
}
