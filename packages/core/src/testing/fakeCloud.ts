import type { Account, AuthGateway, Credentials } from '../account/AuthGateway';
import type { SocialLogin } from '../account/SocialLogin';
import { DomainError } from '../shared/errors';
import type { UserId } from '../shared/ids';
import type { PendingChange, SyncChange, SyncGateway, SyncState, SyncStore } from '../sync/ports';

interface ServerRow extends SyncChange {
  seq: number;
  deviceId: string;
}

const keyOf = ({ table, id }: SyncChange) => `${table}/${id}`;

/** Servidor em memória, com as mesmas regras de conflito do real. Cada `device()` é um aparelho. */
export class FakeCloud {
  /** Imita o servidor que exige confirmar o e-mail. */
  confirmEmail = false;
  offline = false;
  /** Para quem o link do cadastro foi reenviado. */
  readonly resent: string[] = [];
  private readonly passwords = new Map<string, string>();
  private readonly rows = new Map<UserId, Map<string, ServerRow>>();
  /** Códigos de troca de senha enviados. */
  private readonly codes = new Map<string, string>();
  private seq = 0;
  /** Quem o Google ou a Apple diz que é; null = a pessoa desiste. */
  socialEmail: string | null = null;

  device(): { auth: AuthGateway; sync: SyncGateway; social: SocialLogin; server: FakeCloud } {
    let account: Account | null = null;
    let proven: Account | null = null;
    const signedIn = () => {
      this.assertOnline();
      if (!account) throw new DomainError('signed_out', 'Entre na sua conta.');
      return account.id;
    };
    const auth: AuthGateway = {
      current: async () => account,
      signUp: async (credentials) => {
        this.register(credentials);
        return this.confirmEmail ? null : (account = this.authenticate(credentials));
      },
      resendConfirmation: async (email) => {
        this.assertOnline();
        this.resent.push(email);
      },
      signIn: async (credentials) => (account = this.authenticate(credentials)),
      signOut: async () => void (account = null),
      requestPasswordReset: async (email) => {
        this.assertOnline();
        this.codes.set(email, '123456');
      },
      resetPassword: async ({ email, password }, code) => {
        this.assertOnline();
        if (this.codes.get(email) !== code) throw new DomainError('otp_expired', 'Código errado ou vencido.');
        this.codes.delete(email);
        this.passwords.set(email, password);
      },
      deleteAccount: async (password) => {
        const { email } = account ?? { email: '' };
        const id = password === null ? signedIn() : this.authenticate({ email, password }).id;
        this.passwords.delete(email);
        this.rows.delete(id);
        account = null;
      },
    };
    const sync: SyncGateway = {
      push: async (deviceId, changes) => this.receive(signedIn(), deviceId, changes),
      pull: async (deviceId, after, limit) => this.since(signedIn(), deviceId, after, limit),
    };
    const prove = async (): Promise<Account | null> => {
      this.assertOnline();
      const email = this.socialEmail;
      return (proven = email === null ? null : { id: `user:${email}` as UserId, email, passwordless: true });
    };
    const social: SocialLogin = {
      providers: ['google', 'apple'],
      start: prove,
      resume: async () => null,
      enter: async () => {
        if (!proven) throw new DomainError('signed_out', 'Entre na sua conta.');
        return (account = proven);
      },
    };
    return { auth, sync, social, server: this };
  }

  private assertOnline() {
    if (this.offline) throw new DomainError('offline', 'Sem conexão.');
  }

  private register({ email, password }: Credentials) {
    this.assertOnline();
    if (this.passwords.has(email)) throw new DomainError('email_taken', 'Já existe uma conta com este e-mail.');
    this.passwords.set(email, password);
  }

  private authenticate({ email, password }: Credentials): Account {
    this.assertOnline();
    if (this.passwords.get(email) !== password) throw new DomainError('bad_credentials', 'E-mail ou senha incorretos.');
    return { id: `user:${email}` as UserId, email };
  }

  private rowsOf(userId: UserId) {
    const rows = this.rows.get(userId) ?? new Map<string, ServerRow>();
    this.rows.set(userId, rows);
    return rows;
  }

  private receive(userId: UserId, deviceId: string, changes: SyncChange[]) {
    const rows = this.rowsOf(userId);
    for (const change of changes) {
      const known = rows.get(keyOf(change));
      // A versão que perde não some do caminho: a vencedora volta para quem enviou.
      const winner = known && known.changedAt >= change.changedAt ? known : { ...change, deviceId };
      rows.set(keyOf(change), { ...winner, seq: ++this.seq });
    }
  }

  private since(userId: UserId, deviceId: string, after: number, limit: number) {
    const rows = [...this.rowsOf(userId).values()]
      .filter((r) => r.seq > after && r.deviceId !== deviceId)
      .sort((a, b) => a.seq - b.seq)
      .slice(0, limit);
    const changes = rows.map(({ table, id, changedAt, data }) => ({ table, id, changedAt, data }));
    return { changes, cursor: rows.at(-1)?.seq ?? after };
  }
}

const NOT_LINKED = { accountId: null, deviceId: null, cursor: 0, lastSyncedAt: null };

/** Linhas soltas, sem ligação com os repositórios em memória. */
export class InMemorySyncStore implements SyncStore {
  readonly rows = new Map<string, SyncChange>();
  private readonly changed = new Map<string, PendingChange>();
  private link_: Omit<SyncState, 'pending'> = NOT_LINKED;
  private seq = 0;

  /** Uma edição feita no aparelho. */
  edit(change: SyncChange) {
    this.rows.set(keyOf(change), change);
    this.changed.set(keyOf(change), { ...change, seq: ++this.seq });
  }

  state = async (): Promise<SyncState> => ({ ...this.link_, pending: this.changed.size });

  link = async (accountId: UserId, deviceId: string) => {
    this.link_ = { ...NOT_LINKED, accountId, deviceId };
    this.changed.forEach((change, key) => this.changed.set(key, { ...change, changedAt: 0 }));
  };

  pending = async (limit: number) => [...this.changed.values()].slice(0, limit);

  confirm = async (changes: PendingChange[]) =>
    changes.forEach((c) => this.changed.get(keyOf(c))?.seq === c.seq && this.changed.delete(keyOf(c)));

  apply = async (changes: SyncChange[], cursor: number) => {
    for (const change of changes) {
      if ((this.changed.get(keyOf(change))?.changedAt ?? -1) > change.changedAt) continue;
      this.changed.delete(keyOf(change));
      this.rows.set(keyOf(change), change);
    }
    this.link_ = { ...this.link_, cursor };
  };

  finish = async (at: Date) => void (this.link_ = { ...this.link_, lastSyncedAt: at });

  unlink = async () => {
    this.link_ = NOT_LINKED;
    this.rows.forEach((row) => this.edit({ ...row, changedAt: 0 }));
  };

  erase = async () => {
    this.rows.clear();
    this.changed.clear();
    this.link_ = NOT_LINKED;
  };
}
