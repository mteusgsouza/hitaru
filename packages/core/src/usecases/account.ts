import type { Account, AuthGateway, Credentials } from '../account/AuthGateway';
import { assertStrongPassword, normalizeCredentials } from '../account/credentials';
import { DomainError } from '../shared/errors';
import type { UserId } from '../shared/ids';
import type { SyncStore } from '../sync/ports';
import { otherAccountError, type Cloud, type SyncProgress } from './SyncProgress';

export interface AccountDeps {
  cloud: Cloud | null;
  syncStore: SyncStore;
  syncProgress: SyncProgress;
}

export interface SignInOptions {
  /** Aceita apagar do aparelho os dados de outra conta que entrou nele antes. */
  replaceData?: boolean;
}

export interface SignInResult {
  account: Account;
  /** false = entrou, mas a primeira sincronização falhou; ela é refeita sozinha depois. */
  synced: boolean;
}

function authOf({ cloud }: AccountDeps): AuthGateway {
  if (!cloud) throw new DomainError('no_cloud', 'Esta versão do app não tem contas.');
  return cloud.auth;
}

/** Os dados do aparelho pertencem a uma conta só: ou são dela, ou saem. */
async function adopt({ syncStore, syncProgress }: AccountDeps, account: Account): Promise<SignInResult> {
  // Uma sincronização automática pode ter começado enquanto a pessoa entrava.
  await syncProgress.idle();
  const { accountId } = await syncStore.state();
  if (accountId !== null && accountId !== account.id) await syncStore.erase();
  const synced = await syncProgress.execute().then(
    () => true,
    () => false,
  );
  return { account, synced };
}

export class SignIn {
  constructor(private readonly deps: AccountDeps) {}

  async execute(input: Credentials, { replaceData = false }: SignInOptions = {}): Promise<SignInResult> {
    const auth = authOf(this.deps);
    const credentials = normalizeCredentials(input);
    await this.deps.syncProgress.idle();
    const account = await auth.signIn(credentials);
    if (!replaceData && (await this.belongsToOther(account.id))) {
      await auth.signOut();
      throw otherAccountError();
    }
    return adopt(this.deps, account);
  }

  private async belongsToOther(id: UserId): Promise<boolean> {
    const { accountId } = await this.deps.syncStore.state();
    return accountId !== null && accountId !== id;
  }
}

export class SignUp {
  constructor(private readonly deps: AccountDeps) {}

  /** null = falta confirmar o e-mail; os dados do aparelho só sobem quando a pessoa entrar. */
  async execute(input: Credentials, { replaceData = false }: SignInOptions = {}): Promise<SignInResult | null> {
    const auth = authOf(this.deps);
    const credentials = normalizeCredentials(input);
    assertStrongPassword(credentials.password);
    await this.deps.syncProgress.idle();
    // Uma conta nova nunca é a dona dos dados que já estavam ligados a outra.
    const { accountId } = await this.deps.syncStore.state();
    if (accountId !== null && !replaceData) throw otherAccountError();
    const account = await auth.signUp(credentials);
    return account && adopt(this.deps, account);
  }
}

/** Sai da conta sem apagar nada: dá para continuar estudando e entrar de novo depois. */
export class SignOut {
  constructor(private readonly deps: AccountDeps) {}

  async execute(): Promise<void> {
    await this.deps.syncProgress.idle();
    await authOf(this.deps).signOut();
  }
}

export interface AccountStatus {
  /** false = o build não tem servidor: esconda tudo sobre contas. */
  available: boolean;
  account: Account | null;
  lastSyncedAt: Date | null;
  pending: number;
}

export class GetAccountStatus {
  constructor(private readonly deps: Pick<AccountDeps, 'cloud' | 'syncStore'>) {}

  async execute(): Promise<AccountStatus> {
    const { cloud, syncStore } = this.deps;
    const { lastSyncedAt, pending } = await syncStore.state();
    return { available: cloud !== null, account: (await cloud?.auth.current()) ?? null, lastSyncedAt, pending };
  }
}
