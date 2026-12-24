import type { Account, AuthGateway, Credentials } from '../account/AuthGateway';
import type { SocialLogin } from '../account/SocialLogin';
import { DomainError } from '../shared/errors';
import type { UserId } from '../shared/ids';
import type { SyncChange, SyncGateway } from '../sync/ports';

interface ServerRow extends SyncChange {
  seq: number;
  deviceId: string;
}

/** O código de todos os e-mails do servidor em memória. */
export const CODE = '123456';

export const keyOf = ({ table, id }: SyncChange) => `${table}/${id}`;

/** Servidor em memória, com as mesmas regras de conflito do real. Cada `device()` é um aparelho. */
export class FakeCloud {
  /** Imita o servidor que pede o código do e-mail para terminar o cadastro. O código é sempre `CODE`. */
  confirmEmail = false;
  offline = false;
  /** Para quem o código do cadastro foi reenviado. */
  readonly resent: string[] = [];
  private readonly passwords = new Map<string, string>();
  /** Cadastros à espera do código, com a senha de quem começou. */
  private readonly unconfirmed = new Map<string, string>();
  private readonly rows = new Map<UserId, Map<string, ServerRow>>();
  /** Códigos de troca de senha enviados. */
  private readonly codes = new Map<string, string>();
  private seq = 0;
  /** Quem o Google ou a Apple diz que é; null = a pessoa desiste. */
  socialEmail: string | null = null;

  device(): { auth: AuthGateway; sync: SyncGateway; social: SocialLogin; server: FakeCloud } {
    let account: Account | null = null;
    const signedIn = () => {
      this.assertOnline();
      if (!account) throw new DomainError('signed_out', 'Entre na sua conta.');
      return account.id;
    };
    const auth: AuthGateway = {
      current: async () => account,
      hasSession: async () => account !== null,
      signUp: async (credentials) => {
        this.register(credentials);
        return this.confirmEmail ? null : (account = this.authenticate(credentials));
      },
      confirmSignUp: async (credentials, code) => {
        this.confirm(credentials, code);
        return (account = this.authenticate(credentials));
      },
      resendConfirmation: async (email) => {
        this.assertOnline();
        this.resent.push(email);
      },
      signIn: async (credentials) => (account = this.authenticate(credentials)),
      signOut: async () => void (account = null),
      requestPasswordReset: async (email) => {
        this.assertOnline();
        this.codes.set(email, CODE);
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
    return { auth, sync, social: this.social((entered) => (account = entered)), server: this };
  }

  private social(enter: (account: Account) => Account): SocialLogin {
    let proven: Account | null = null;
    return {
      providers: ['google', 'apple'],
      start: async () => {
        this.assertOnline();
        const email = this.socialEmail;
        return (proven = email === null ? null : { id: `user:${email}` as UserId, email, passwordless: true });
      },
      resume: async () => null,
      enter: async () => {
        if (!proven) throw new DomainError('signed_out', 'Entre na sua conta.');
        return enter(proven);
      },
    };
  }

  private assertOnline() {
    if (this.offline) throw new DomainError('offline', 'Sem conexão.');
  }

  private register({ email, password }: Credentials) {
    this.assertOnline();
    if (this.passwords.has(email)) throw new DomainError('email_exists', 'Já existe uma conta com este e-mail.');
    if (!this.confirmEmail) this.passwords.set(email, password);
    // Como no servidor real, repetir o cadastro não troca a senha de quem começou.
    else if (!this.unconfirmed.has(email)) this.unconfirmed.set(email, password);
  }

  private confirm({ email, password }: Credentials, code: string) {
    this.assertOnline();
    if (code !== CODE || !this.unconfirmed.delete(email)) throw new DomainError('otp_expired', 'Código errado ou vencido.');
    this.passwords.set(email, password);
  }

  private authenticate({ email, password }: Credentials): Account {
    this.assertOnline();
    if (this.unconfirmed.get(email) === password) throw new DomainError('email_not_confirmed', 'Falta confirmar seu e-mail.');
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
