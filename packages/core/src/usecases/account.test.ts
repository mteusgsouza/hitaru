import { describe, expect, it } from 'vitest';
import type { PendingChange } from '../sync/ports';
import { FakeCloud, makeTestContext, SequentialIds } from '../testing';
import { GetAccountStatus, SignIn, SignOut, SignUp } from './account';
import { SYNC_BATCH, SyncProgress } from './SyncProgress';

const ana = { email: 'ana@exemplo.com', password: 'mergulho-1' };
const bia = { email: 'bia@exemplo.com', password: 'mergulho-2' };
const row = (id: string, changedAt: number, title = id) => ({ table: 'decks', id, changedAt, data: { title } });

let devices = 0;

function aDevice(server = new FakeCloud()) {
  const cloud = server.device();
  const ctx = { ...makeTestContext(), cloud };
  // Ids diferentes em cada aparelho, como os do app.
  ctx.ids = new SequentialIds(`aparelho${++devices}`);
  const syncProgress = new SyncProgress(ctx);
  const deps = { ...ctx, syncProgress };
  return {
    server,
    cloud,
    store: ctx.syncStore,
    sync: syncProgress,
    signIn: new SignIn(deps),
    signUp: new SignUp(deps),
    signOut: new SignOut(deps),
    status: new GetAccountStatus(deps),
    title: (id: string) => ctx.syncStore.rows.get(`decks/${id}`)?.data?.title,
  };
}

async function twoDevices() {
  const phone = aDevice();
  await phone.signUp.execute(ana);
  const laptop = aDevice(phone.server);
  await laptop.signIn.execute(ana);
  return { phone, laptop };
}

describe('conta', () => {
  it('confere e-mail e senha antes de criar', async () => {
    const { signUp } = aDevice();
    await expect(signUp.execute({ ...ana, email: 'ana' })).rejects.toMatchObject({ code: 'invalid_email' });
    await expect(signUp.execute({ ...ana, password: 'curta' })).rejects.toMatchObject({ code: 'weak_password' });
  });

  it('quem usava sem conta leva os dados para ela e os vê no outro aparelho', async () => {
    const phone = aDevice();
    phone.store.edit(row('kana', 10));
    const result = await phone.signUp.execute({ ...ana, email: '  Ana@Exemplo.com ' });
    expect(result).toMatchObject({ account: { email: ana.email }, synced: true });

    const laptop = aDevice(phone.server);
    await laptop.signIn.execute(ana);
    expect(laptop.title('kana')).toBe('kana');
    expect(await laptop.status.execute()).toMatchObject({ account: { email: ana.email }, pending: 0 });
  });

  it('com confirmação de e-mail, nada sobe até a pessoa entrar', async () => {
    const phone = aDevice();
    phone.server.confirmEmail = true;
    phone.store.edit(row('kana', 10));
    expect(await phone.signUp.execute(ana)).toBeNull();
    expect((await phone.store.state()).accountId).toBeNull();
  });

  it('entrar funciona mesmo se a primeira sincronização falhar', async () => {
    const phone = aDevice();
    await phone.signUp.execute(ana);
    const laptop = aDevice(phone.server);
    laptop.cloud.sync.pull = () => Promise.reject(new Error('caiu'));
    expect(await laptop.signIn.execute(ana)).toMatchObject({ synced: false });
  });

  it('outra conta no mesmo aparelho só entra se aceitar apagar os dados', async () => {
    const phone = aDevice();
    await phone.signUp.execute(ana);
    phone.store.edit(row('segredo', 10));
    await phone.sync.execute();
    await phone.signOut.execute();
    await aDevice(phone.server).signUp.execute(bia);

    await expect(phone.signIn.execute(bia)).rejects.toMatchObject({ code: 'other_account' });
    expect(await phone.cloud.auth.current()).toBeNull();
    expect(phone.title('segredo')).toBe('segredo');

    await phone.signIn.execute(bia, { replaceData: true });
    expect(phone.store.rows.size).toBe(0);
  });

  it('sair mantém os dados, e voltar à mesma conta envia o que mudou', async () => {
    const { phone, laptop } = await twoDevices();
    await phone.signOut.execute();
    phone.store.edit(row('kana', 10));
    expect(await phone.sync.execute()).toBeNull();
    await phone.signIn.execute(ana);
    await laptop.sync.execute();
    expect(laptop.title('kana')).toBe('kana');
  });
});

describe('sync', () => {
  it('no conflito, os dois aparelhos ficam com a edição mais recente', async () => {
    const { phone, laptop } = await twoDevices();
    laptop.store.edit(row('kana', 20, 'novo'));
    phone.store.edit(row('kana', 10, 'velho'));
    await laptop.sync.execute();
    await phone.sync.execute();
    await laptop.sync.execute();
    expect([phone.title('kana'), laptop.title('kana')]).toEqual(['novo', 'novo']);
  });

  it('envia e recebe em lotes, e não devolve ao aparelho o que ele enviou', async () => {
    const { phone, laptop } = await twoDevices();
    const total = SYNC_BATCH + 1;
    for (let i = 0; i < total; i++) phone.store.edit(row(`d${i}`, 10));
    expect(await phone.sync.execute()).toEqual({ sent: total, received: 0 });
    expect(await laptop.sync.execute()).toEqual({ sent: 0, received: total });
  });

  it('o que foi editado durante o envio continua pendente', async () => {
    const { phone } = await twoDevices();
    phone.store.edit(row('kana', 10, 'antes'));
    const [sent] = (await phone.store.pending(1)) as [PendingChange];
    phone.store.edit(row('kana', 11, 'depois'));
    await phone.store.confirm([sent]);
    expect((await phone.store.state()).pending).toBe(1);
  });

  it('sem conexão falha sem perder nada, e chamadas simultâneas viram uma só', async () => {
    const { phone } = await twoDevices();
    phone.store.edit(row('kana', 10));
    phone.server.offline = true;
    await expect(phone.sync.execute()).rejects.toMatchObject({ code: 'offline' });
    phone.server.offline = false;
    const results = await Promise.all([phone.sync.execute(), phone.sync.execute()]);
    expect(results[0]).toBe(results[1]);
    expect(results[0]).toEqual({ sent: 1, received: 0 });
  });
});
