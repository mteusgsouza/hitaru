import type { Account } from '../account/AuthGateway';
import type { SocialLogin, SocialProvider } from '../account/SocialLogin';
import { DomainError } from '../shared/errors';
import { adopt, belongsToOther, type AccountDeps, type SignInResult } from './account';
import { otherAccountError } from './SyncProgress';

/** Entrar com Google ou Apple. Quem ainda não tem conta ganha uma. */
export class SocialSignIn {
  constructor(private readonly deps: AccountDeps) {}

  get providers(): SocialProvider[] {
    return this.deps.cloud?.social?.providers ?? [];
  }

  /** null = a pessoa desistiu, ou o app saiu da tela e continua em `resume`. */
  start(provider: SocialProvider): Promise<SignInResult | null> {
    return this.finish((social) => social.start(provider));
  }

  /** Chame ao abrir a tela de conta: na web, termina o login de quem está voltando do serviço. */
  async resume(): Promise<SignInResult | null> {
    return this.deps.cloud?.social ? this.finish((social) => social.resume()) : null;
  }

  /** Depois de um `other_account`: aceita apagar do aparelho os dados da outra conta. */
  async replaceData(): Promise<SignInResult> {
    await this.deps.syncProgress.idle();
    return adopt(this.deps, await this.social().enter());
  }

  private async finish(prove: (social: SocialLogin) => Promise<Account | null>): Promise<SignInResult | null> {
    const social = this.social();
    const account = await prove(social);
    if (!account) return null;
    await this.deps.syncProgress.idle();
    if (await belongsToOther(this.deps.syncStore, account.id)) throw otherAccountError();
    return adopt(this.deps, await social.enter());
  }

  private social(): SocialLogin {
    const social = this.deps.cloud?.social;
    if (!social) throw new DomainError('no_social', 'Esta versão do app só tem contas por e-mail.');
    return social;
  }
}
