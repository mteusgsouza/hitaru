import { describe } from 'vitest';
import { ankiContract } from './anki';
import { cardContract } from './cards';
import { contentContract } from './content';
import { examContract } from './exams';
import { immersionContract } from './immersion';
import { profileContract } from './profile';
import { reviewLogContract } from './reviewLogs';
import type { MakeRepositories } from './types';
import { unitOfWorkContract } from './unitOfWork';

export type { MakeRepositories, Repositories } from './types';

/** O comportamento que toda implementação dos repositórios precisa cumprir. */
export function describeRepositoryContract(name: string, make: MakeRepositories): void {
  describe(`contrato dos repositórios: ${name}`, () => {
    contentContract(make);
    cardContract(make);
    reviewLogContract(make);
    immersionContract(make);
    profileContract(make);
    examContract(make);
    ankiContract(make);
    unitOfWorkContract(make);
  });
}
