import { describe } from 'vitest';
import { cardContract } from './cards';
import { contentContract } from './content';
import { reviewLogContract } from './reviewLogs';
import type { MakeRepositories } from './types';

export type { MakeRepositories, Repositories } from './types';

/** O comportamento que toda implementação dos repositórios precisa cumprir. */
export function describeRepositoryContract(name: string, make: MakeRepositories): void {
  describe(`contrato dos repositórios: ${name}`, () => {
    contentContract(make);
    cardContract(make);
    reviewLogContract(make);
  });
}
