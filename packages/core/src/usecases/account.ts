import type { Account, AuthGateway, Credentials } from '../account/AuthGateway';
import { assertStrongPassword, normalizeCode, normalizeCredentials, normalizeEmail } from '../account/credentials';
import { DomainError } from '../shared/errors';
import type { UserId } from '../shared/ids';
import type { DeckRepository } from '../decks/DeckRepository';
import type { SyncStore } from '../sync/ports';
import type { Cloud, SyncProgress } from './SyncProgress';

export interface AccountDeps {
  cloud: Cloud | null;
  syncStore: SyncStore;
  syncProgress: SyncProgress;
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

/** Traz para o aparelho os dados da conta que acabou de entrar. Se ele tinha os de outra, o `SyncProgress` faz a troca. */
export async function adopt({ syncProgress }: Pick<AccountDeps, 'syncProgress'>, account: Account): Promise<SignInResult> {
  // Uma sincronização automática pode ter começado enquanto a pessoa entrava.
  await syncProgress.idle();
  const synced = await syncProgress.execute().then(
    () => true,
    () => false,
  );
  return { account, synced };
}

export class SignIn {
  constructor(private readonly deps: AccountDeps) {}

  async execute(input: Credentials): Promise<SignInResult> {
    const auth = authOf(this.deps);
    const credentials = normalizeCredentials(input);
    await this.deps.syncProgress.idle();
    return adopt(this.deps, await auth.signIn(credentials));
  }
}

export class SignUp {
  constructor(private readonly deps: AccountDeps) {}

  /** null = falta o código do e-mail (`ConfirmSignUp`); os dados do aparelho só sobem depois dele. */
  async execute(input: Credentials): Promise<SignInResult | null> {
    const auth = authOf(this.deps);
    const credentials = normalizeCredentials(input);
    assertStrongPassword(credentials.password);
    await this.deps.syncProgress.idle();
    const account = await auth.signUp(credentials);
    return account && adopt(this.deps, account);
  }
}

/** Termina o cadastro com o código do e-mail e já entra na conta. */
export class ConfirmSignUp {
  constructor(private readonly deps: AccountDeps) {}

  async execute(input: Credentials, code: string): Promise<SignInResult> {
    const auth = authOf(this.deps);
    const credentials = normalizeCredentials(input);
    const digits = normalizeCode(code);
    await this.deps.syncProgress.idle();
    return adopt(this.deps, await auth.confirmSignUp(credentials, digits));
  }
}

/** Sai da conta sem apagar nada. Antes envia o que falta: depois, só entrando de novo daria para enviar. */
export class SignOut {
  constructor(private readonly deps: AccountDeps) {}

  async execute(): Promise<void> {
    const { syncProgress, syncStore } = this.deps;
    // A que já estava em andamento pode não ter visto as últimas mudanças.
    await syncProgress.idle();
    const saved = await syncProgress.execute().then(
      () => true,
      () => false,
    );
    if (!saved && (await syncStore.state()).pending > 0) {
      throw new DomainError('not_saved', 'Seu progresso ainda não foi salvo na conta. Confira a internet e tente sair de novo.');
    }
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
    const digits = normalizeCode(code);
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
