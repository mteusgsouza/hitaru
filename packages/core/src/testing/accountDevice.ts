import { ConfirmSignUp, DeleteAccount, GetAccountStatus, RequestPasswordReset, ResendConfirmation, ResetPassword, SignIn, SignOut, SignUp } from '../usecases/account';
import { SyncProgress } from '../usecases/SyncProgress';
import { makeTestContext } from './context';
import { FakeCloud } from './fakeCloud';
import { SequentialIds } from './fakes';

export const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };
export const bia = { email: 'bia@exemplo.com', password: 'mergulho-2' };
export const row = (id: string, changedAt: number, title = id) => ({ table: 'decks', id, changedAt, data: { title } });

let devices = 0;

/** Um aparelho com os casos de uso da conta. Passe o `server` de outro para os dois verem a mesma nuvem. */
export function aDevice(server = new FakeCloud()) {
  const cloud = server.device();
  const ctx = { ...makeTestContext(), cloud };
  // Ids diferentes em cada aparelho, como os do app.
  ctx.ids = new SequentialIds(`aparelho${++devices}`);
  const syncProgress = new SyncProgress(ctx);
  const deps = { ...ctx, syncProgress };
  return {
    ctx,
    server,
    cloud,
    store: ctx.syncStore,
    sync: syncProgress,
    signIn: new SignIn(deps),
    signUp: new SignUp(deps),
    confirm: new ConfirmSignUp(deps),
    signOut: new SignOut(deps),
    decks: ctx.decks,
    requestReset: new RequestPasswordReset(deps),
    reset: new ResetPassword(deps),
    resend: new ResendConfirmation(deps),
    remove: new DeleteAccount(deps),
    status: new GetAccountStatus(deps),
    title: (id: string) => ctx.syncStore.rows.get(`decks/${id}`)?.data?.title,
  };
}
