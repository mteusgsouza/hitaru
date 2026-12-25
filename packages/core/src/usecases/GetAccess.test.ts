import { beforeEach, describe, expect, it } from 'vitest';
import { makeTestContext, type TestContext } from '../testing';
import { aDevice, ana } from '../testing/accountDevice';
import type { UserId } from '../shared/ids';
import { GetAccess, type GetAccessDeps } from './GetAccess';

let ctx: TestContext;
const access = (over: Partial<GetAccessDeps> = {}) => new GetAccess({ ...ctx, guestAccess: false, ...over }).execute();
const useApp = () => ctx.learner.save({ declaredLevel: null, onboardedAt: new Date(0) });

beforeEach(() => {
  ctx = makeTestContext();
});

describe('acesso ao app', () => {
  it('com conta obrigatória, só abre para quem entrou, mesmo sem internet', async () => {
    await useApp();
    expect(await access()).toEqual({ open: false, guest: false, carriesProgress: true });
    await ctx.cloud.auth.signUp(ana);
    ctx.cloud.server.offline = true;
    expect((await access()).open).toBe(true);
    await ctx.cloud.auth.signOut();
    expect((await access()).open).toBe(false);
  });

  it('onde dá para usar sem conta, as telas de acesso só aparecem no primeiro uso', async () => {
    expect(await access({ guestAccess: true })).toEqual({ open: false, guest: true, carriesProgress: false });
    await useApp();
    expect((await access({ guestAccess: true })).open).toBe(true);
  });

  it('depois de sair, os dados da conta só abrem entrando de novo, mesmo onde dá para usar sem conta', async () => {
    const { status, signOut, signIn, signUp, ctx: device } = aDevice();
    const check = () => new GetAccess({ ...device, guestAccess: true }).execute();
    await device.learner.save({ declaredLevel: null, onboardedAt: new Date(0) });
    await signUp.execute(ana);
    expect((await check()).open).toBe(true);
    await signOut.execute();
    expect((await status.execute()).account).toBeNull();
    expect(await check()).toEqual({ open: false, guest: false, carriesProgress: false });
    await signIn.execute(ana);
    expect((await check()).open).toBe(true);
  });

  it('progresso ligado a outra conta não vai junto', async () => {
    await useApp();
    await ctx.syncStore.link('outra' as UserId, 'aparelho');
    expect((await access()).carriesProgress).toBe(false);
  });

  it('sem servidor, abre no desenvolvimento e avisa num app instalado', async () => {
    expect((await access({ cloud: null, guestAccess: true })).open).toBe(true);
    await expect(access({ cloud: null })).rejects.toMatchObject({ code: 'no_cloud' });
  });
});
