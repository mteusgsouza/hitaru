import type { Account, AuthGateway, Credentials } from '../account/AuthGateway';
import { assertStrongPassword, normalizeCredentials, normalizeEmail } from '../account/credentials';
import { DomainError } from '../shared/errors';
import type { UserId } from '../shared/ids';
import type { DeckRepository } from '../decks/DeckRepository';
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

function authOf({ cloud }: Pick<AccountDeps, 'cloud'>): AuthGateway {
  if (!cloud) throw new DomainError('no_cloud', 'Esta versão do app não tem contas.');
  return cloud.auth;
}

/** O aparelho guarda dados ligados a outra conta? */
export async function belongsToOther(syncStore: SyncStore, id: UserId): Promise<boolean> {
  const { accountId } = await syncStore.state();
  return accountId !== null && accountId !== id;
}

/** Os dados do aparelho pertencem a uma conta só: ou são dela, ou saem. */
export async function adopt({ syncStore, syncProgress }: AccountDeps, account: Account): Promise<SignInResult> {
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
    if (!replaceData && (await belongsToOther(this.deps.syncStore, account.id))) {
      await auth.signOut();
      throw otherAccountError();
    }
    return adopt(this.deps, account);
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

export class ResendConfirmation {
  constructor(private readonly deps: Pick<AccountDeps, 'cloud'>) {}

  async execute(email: string): Promise<void> {
    await authOf(this.deps).resendConfirmation(normalizeEmail(email));
  }
}

export class RequestPasswordReset {
  constructor(private readonly deps: Pick<AccountDeps, 'cloud'>) {}

  async execute(email: string): Promise<void> {
    await authOf(this.deps).requestPasswordReset(normalizeEmail(email));
  }
}

export class ResetPassword {
  constructor(private readonly deps: AccountDeps) {}

  /** Só troca a senha; para entrar com ela, use `SignIn`, que cuida dos dados do aparelho. */
  async execute(input: Credentials, code: string): Promise<void> {
    const credentials = normalizeCredentials(input);
    assertStrongPassword(credentials.password);
    const digits = code.replace(/\s/g, '');
    if (!digits) throw new DomainError('missing_code', 'Digite o código que enviamos.');
    await this.deps.syncProgress.idle();
    await authOf(this.deps).resetPassword(credentials, digits);
  }
}

/** Apaga a conta e tudo que está no servidor. O progresso continua neste aparelho, sem conta. */
export class DeleteAccount {
  constructor(private readonly deps: AccountDeps & { decks: DeckRepository }) {}

  /** `confirmation` é a senha, ou o e-mail numa conta sem senha. `localUser` é o dono dos decks deste aparelho. */
  async execute(confirmation: string, localUser: UserId): Promise<void> {
    const auth = authOf(this.deps);
    const passwordless = (await auth.current())?.passwordless ?? false;
    if (passwordless) await this.assertEmail(confirmation);
    else if (!confirmation) throw new DomainError('missing_password', 'Digite a senha.');
    const { syncProgress, syncStore, decks } = this.deps;
    await syncProgress.idle();
    await auth.deleteAccount(passwordless ? null : confirmation);
    await syncProgress.idle();
    const published = (await decks.findAll()).filter((d) => d.ownerId === localUser && d.visibility === 'public');
    for (const deck of published) await decks.save({ ...deck, visibility: 'private' });
    await syncStore.unlink();
  }

  private async assertEmail(typed: string): Promise<void> {
    const account = await authOf(this.deps).current();
    if (normalizeEmail(typed) !== account?.email.toLowerCase()) {
      throw new DomainError('wrong_email', 'O e-mail não é o desta conta.');
    }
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
