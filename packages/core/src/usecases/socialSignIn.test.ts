import { beforeEach, describe, expect, it } from 'vitest';
import type { UserId } from '../shared/ids';
import { makeTestContext, type TestContext } from '../testing';
import { DeleteAccount } from './account';
import { SocialSignIn } from './SocialSignIn';
import { SyncProgress } from './SyncProgress';

const email = 'ana@exemplo.com';
let ctx: TestContext;
let login: SocialSignIn;
const depsOf = (c: TestContext) => ({ ...c, syncProgress: new SyncProgress(c) });

beforeEach(() => {
  ctx = makeTestContext();
  login = new SocialSignIn(depsOf(ctx));
  ctx.cloud.server.socialEmail = email;
});

describe('entrar com Google ou Apple', () => {
  it('entra e liga o aparelho à conta', async () => {
    expect(login.providers).toEqual(['google', 'apple']);
    expect(await login.start('google')).toMatchObject({ account: { email }, synced: true });
    expect((await ctx.syncStore.state()).accountId).toBe(`user:${email}`);
  });

  it('quem desiste continua fora, e abrir a tela sem estar voltando não faz nada', async () => {
    ctx.cloud.server.socialEmail = null;
    expect(await login.start('apple')).toBeNull();
    expect(await login.resume()).toBeNull();
    expect(await ctx.cloud.auth.current()).toBeNull();
  });

  it('não entra nem apaga os dados de outra conta sem a pessoa aceitar', async () => {
    await ctx.syncStore.link('outra' as UserId, 'aparelho');
    await expect(login.start('google')).rejects.toMatchObject({ code: 'other_account' });
    expect(await ctx.cloud.auth.current()).toBeNull();
    expect((await ctx.syncStore.state()).accountId).toBe('outra');
    await login.replaceData();
    expect(await ctx.cloud.auth.current()).toMatchObject({ email });
    expect((await ctx.syncStore.state()).accountId).toBe(`user:${email}`);
  });

  it('num build sem servidor não oferece nada', async () => {
    const offline = new SocialSignIn({ ...depsOf(ctx), cloud: null });
    expect(offline.providers).toEqual([]);
    expect(await offline.resume()).toBeNull();
    await expect(offline.start('google')).rejects.toMatchObject({ code: 'no_social' });
  });

  it('conta sem senha é apagada com o e-mail dela', async () => {
    await login.start('google');
    const remove = new DeleteAccount(depsOf(ctx));
    await expect(remove.execute('bia@exemplo.com', 'local' as UserId)).rejects.toMatchObject({ code: 'wrong_email' });
    expect(await ctx.cloud.auth.current()).not.toBeNull();
    await remove.execute(' Ana@exemplo.com', 'local' as UserId);
    expect(await ctx.cloud.auth.current()).toBeNull();
  });
});
