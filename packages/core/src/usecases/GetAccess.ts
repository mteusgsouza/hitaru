import type { LearnerProfileRepository } from '../profile/repositories';
import { DomainError } from '../shared/errors';
import type { SyncStore } from '../sync/ports';
import type { Cloud } from './SyncProgress';

export interface GetAccessDeps {
  cloud: Cloud | null;
  learner: LearnerProfileRepository;
  syncStore: SyncStore;
  /** Este build pode ser usado sem conta? */
  guestAccess: boolean;
}

export interface Access {
  /** false = mostrar as telas de entrar e criar conta antes do app. */
  open: boolean;
  /** Dá para seguir sem conta? Depois que uma conta entrou neste aparelho, não: os dados aqui são dela. */
  guest: boolean;
  /** O aparelho tem progresso feito sem conta, que vai junto quando a pessoa entrar. */
  carriesProgress: boolean;
}

/** Decide se o app abre. Nunca espera a rede: quem já entrou continua usando sem internet. */
export class GetAccess {
  constructor(private readonly deps: GetAccessDeps) {}

  async execute(): Promise<Access> {
    const { cloud, learner, syncStore, guestAccess } = this.deps;
    if (!cloud && !guestAccess) {
      throw new DomainError('no_cloud', 'Esta versão do Hitaru foi gerada sem o endereço do servidor. Baixe outra versão.');
    }
    const known = (await learner.load()) !== null;
    const { accountId } = await syncStore.state();
    // Sem servidor não há conta para pedir.
    const signedIn = !cloud || (await cloud.auth.hasSession());
    const guest = guestAccess && accountId === null;
    return { open: signedIn || (guest && known), guest, carriesProgress: known && accountId === null };
  }
}

/** Alguém entrou na conta neste aparelho? Não usa a rede. */
export class HasSession {
  constructor(private readonly deps: { cloud: Cloud | null }) {}

  async execute(): Promise<boolean> {
    return (await this.deps.cloud?.auth.hasSession()) ?? false;
  }
}
