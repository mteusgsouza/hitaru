import type { Account } from './AuthGateway';

export const SOCIAL_PROVIDERS = ['google', 'apple'] as const;
export type SocialProvider = (typeof SOCIAL_PROVIDERS)[number];

/**
 * Porta para entrar com a conta de outro serviço. Tem duas fases: primeiro a pessoa prova quem é,
 * depois o aparelho entra na conta. Entre uma e outra o app espera a sincronização em andamento, que é da conta anterior.
 */
export interface SocialLogin {
  /** Os serviços configurados neste build. */
  readonly providers: SocialProvider[];
  /** null = a pessoa desistiu, ou a página saiu do app e a resposta chega em `resume`. */
  start(provider: SocialProvider): Promise<Account | null>;
  /** Na web, a volta do serviço reabre o app. null = ninguém está voltando. */
  resume(): Promise<Account | null>;
  /** Entra com a conta que `start` ou `resume` acabou de provar. */
  enter(): Promise<Account>;
}
