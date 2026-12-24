import { describe, expect, it } from 'vitest';
import { aDevice, ana, bia, row } from '../testing/accountDevice';
import { SYNC_BATCH } from './SyncProgress';

/** Um celular em que a Ana entrou, num servidor onde a Bia também tem conta. */
async function anasPhone() {
  const phone = aDevice();
  await phone.signUp.execute(ana);
  await aDevice(phone.server).signUp.execute(bia);
  return phone;
}

/** A sessão cai sem a pessoa pedir: a senha foi trocada em outro aparelho, por exemplo. */
const dropSession = (phone: ReturnType<typeof aDevice>) => phone.cloud.auth.signOut();

describe('sair', () => {
  it('envia o que falta antes de encerrar a sessão', async () => {
    const phone = await anasPhone();
    phone.store.edit(row('kana', 10));
    await phone.signOut.execute();
    expect(await phone.cloud.auth.current()).toBeNull();
    const laptop = aDevice(phone.server);
    await laptop.signIn.execute(ana);
    expect(laptop.title('kana')).toBe('kana');
  });

  it('não encerra enquanto houver algo que não foi salvo na conta', async () => {
    const phone = await anasPhone();
    phone.store.edit(row('kana', 10));
    phone.server.offline = true;
    await expect(phone.signOut.execute()).rejects.toMatchObject({ code: 'not_saved' });
    expect(await phone.cloud.auth.current()).toMatchObject({ email: ana.email });
    phone.server.offline = false;
    await phone.signOut.execute();
    expect(await phone.cloud.auth.current()).toBeNull();
  });

  it('com tudo salvo, sai mesmo sem internet', async () => {
    const phone = await anasPhone();
    phone.server.offline = true;
    await phone.signOut.execute();
    expect(await phone.cloud.auth.current()).toBeNull();
  });
});

describe('trocar de conta no mesmo aparelho', () => {
  it('entra direto, sem misturar, e o progresso da anterior volta com ela', async () => {
    const phone = await anasPhone();
    phone.store.edit(row('da-ana', 10));
    await phone.signOut.execute();
    expect(await phone.signIn.execute(bia)).toMatchObject({ account: { email: bia.email }, synced: true });
    expect(phone.store.rows.size).toBe(0);

    phone.store.edit(row('da-bia', 10));
    await phone.signOut.execute();
    await phone.signIn.execute(ana);
    expect([...phone.store.rows.keys()]).toEqual(['decks/da-ana']);
  });

  it('se a sessão caiu com algo por enviar, isso espera no aparelho e sobe quando a dona volta', async () => {
    const phone = await anasPhone();
    const total = SYNC_BATCH + 1;
    for (let i = 0; i < total; i++) phone.store.edit(row(`d${i}`, 10));
    await dropSession(phone);

    await phone.signIn.execute(bia);
    expect(phone.store.rows.size).toBe(0);
    const biasLaptop = aDevice(phone.server);
    await biasLaptop.signIn.execute(bia);
    expect(biasLaptop.store.rows.size).toBe(0);

    await phone.signOut.execute();
    await phone.signIn.execute(ana);
    expect(phone.store.rows.size).toBe(total);
    const laptop = aDevice(phone.server);
    await laptop.signIn.execute(ana);
    expect(laptop.store.rows.size).toBe(total);
    // Já subiu: não é enviado outra vez.
    expect(await phone.sync.execute()).toEqual({ sent: 0, received: 0 });
  });

  it('o que esperou no aparelho não vence uma edição mais nova feita em outro', async () => {
    const phone = await anasPhone();
    phone.store.edit(row('kana', 10, 'velho'));
    await dropSession(phone);
    await phone.signIn.execute(bia);
    const laptop = aDevice(phone.server);
    await laptop.signIn.execute(ana);
    laptop.store.edit(row('kana', 20, 'novo'));
    await laptop.sync.execute();
    await phone.signOut.execute();
    await phone.signIn.execute(ana);
    expect(phone.title('kana')).toBe('novo');
  });
});
