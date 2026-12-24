import { DomainError, type Account, type SocialLogin, type SocialProvider } from '@hitaru/core';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { toDomainError } from './errors';
import { accountOf } from './SupabaseAuth';

/** Quem abre a página do Google ou da Apple em cada plataforma. */
export interface AuthBrowser {
  /** Para onde o serviço volta. Precisa estar em Redirect URLs, no Supabase. */
  redirectTo: string;
  /** Devolve o endereço de volta; null = a pessoa fechou, ou a página atual saiu do app. */
  open(url: string): Promise<string | null>;
  /** O endereço de volta com que o app foi aberto, uma vez só. */
  returned(): string | null;
}

type OAuthClient = Pick<SupabaseClient['auth'], 'signInWithOAuth' | 'exchangeCodeForSession'>;
type MainClient = Pick<SupabaseClient['auth'], 'setSession'>;

/** O Supabase devolve os dados na query; alguns erros chegam depois do `#`. */
function paramsOf(url: string): URLSearchParams {
  const [address = '', hash = ''] = url.split('#');
  return new URLSearchParams([address.split('?')[1], hash].filter(Boolean).join('&'));
}

/**
 * Login pelo navegador com PKCE: o código que volta só serve neste aparelho, então um link de
 * outra pessoa não troca a conta daqui. `oauth` é um cliente à parte; a sessão só passa para o
 * principal em `enter`.
 */
export class SupabaseSocialLogin implements SocialLogin {
  private proven: Session | null = null;

  constructor(
    readonly providers: SocialProvider[],
    private readonly oauth: OAuthClient,
    private readonly main: MainClient,
    private readonly browser: AuthBrowser,
  ) {}

  async start(provider: SocialProvider): Promise<Account | null> {
    const options = { redirectTo: this.browser.redirectTo, skipBrowserRedirect: true };
    const { data, error } = await this.oauth.signInWithOAuth({ provider, options });
    if (error) throw toDomainError(error);
    return this.prove(await this.browser.open(data.url!));
  }

  resume(): Promise<Account | null> {
    return this.prove(this.browser.returned());
  }

  async enter(): Promise<Account> {
    if (!this.proven) throw new DomainError('signed_out', 'Entre na sua conta para continuar.');
    const { data, error } = await this.main.setSession(this.proven);
    if (error) throw toDomainError(error);
    if (!data.user) throw new DomainError('cloud', 'Não foi possível entrar. Tente de novo.');
    this.proven = null;
    return accountOf(data.user);
  }

  private async prove(url: string | null): Promise<Account | null> {
    if (!url) return null;
    const params = paramsOf(url);
    if (params.get('error') === 'access_denied') return null;
    const code = params.get('code');
    if (!code) throw new DomainError('social_failed', 'Não foi possível entrar por este serviço. Tente de novo.');
    const { data, error } = await this.oauth.exchangeCodeForSession(code);
    if (error) {
      const failure = toDomainError(error);
      if (failure.code === 'offline') throw failure;
      throw new DomainError('social_failed', 'Este login venceu. Tente de novo.');
    }
    this.proven = data.session;
    return accountOf(data.user);
  }
}
