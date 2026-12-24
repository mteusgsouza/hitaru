import { describe, expect, it } from 'vitest';
import { CODE } from '../testing';
import { aDevice, ana, bia, row } from '../testing/accountDevice';

describe('terminar o cadastro com o código', () => {
  it('nada sobe até o código do e-mail, que já entra na conta', async () => {
    const phone = aDevice();
    phone.server.confirmEmail = true;
    phone.store.edit(row('kana', 10));
    expect(await phone.signUp.execute(ana)).toBeNull();
    expect((await phone.store.state()).accountId).toBeNull();
    await expect(phone.signIn.execute(ana)).rejects.toMatchObject({ code: 'email_not_confirmed' });
    await expect(phone.confirm.execute(ana, ' ')).rejects.toMatchObject({ code: 'missing_code' });
    await expect(phone.confirm.execute(ana, '000000')).rejects.toMatchObject({ code: 'otp_expired' });
    expect(await phone.confirm.execute(ana, '123 456')).toMatchObject({ account: { email: ana.email }, synced: true });
    expect((await phone.store.state()).pending).toBe(0);
  });

  it('quem começou o cadastro com o e-mail de outra pessoa não fica com a senha valendo', async () => {
    const stranger = aDevice();
    stranger.server.confirmEmail = true;
    await stranger.signUp.execute({ ...ana, password: 'intruso-123' });
    const phone = aDevice(stranger.server);
    await phone.signUp.execute(ana);
    await phone.confirm.execute(ana, CODE);
    await expect(stranger.signIn.execute({ ...ana, password: 'intruso-123' })).rejects.toMatchObject({ code: 'bad_credentials' });
  });

  it('num aparelho que era de outra conta, começa sem os dados dela', async () => {
    const phone = aDevice();
    await phone.signUp.execute(bia);
    phone.store.edit(row('da-bia', 10));
    await phone.signOut.execute();
    phone.server.confirmEmail = true;
    await phone.signUp.execute(ana);
    // Até o código, nada muda no aparelho.
    expect(phone.title('da-bia')).toBe('da-bia');
    await phone.confirm.execute(ana, CODE);
    expect((await phone.store.state()).accountId).toBe(`user:${ana.email}`);
    expect(phone.store.rows.size).toBe(0);
  });
});
