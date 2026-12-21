import { describeRepositoryContract } from '@hitaru/core/testing/contract';
import { createSqliteRepositories } from './createRepositories';
import { openNodeDatabase } from './testing/nodeDatabase';

describeRepositoryContract('SQLite', () => createSqliteRepositories(openNodeDatabase()));
