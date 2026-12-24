import type { SocialLogin } from '../account/SocialLogin';
import type { AuthGateway } from '../account/AuthGateway';
import type { Clock } from '../shared/clock';
import type { IdGenerator, UserId } from '../shared/ids';
import type { PendingChange, SyncChange, SyncGateway, SyncStore } from '../sync/ports';

/** A conta na nuvem; null no app quando o build não tem servidor configurado. */
export interface Cloud {
  auth: AuthGateway;
  /** null = só contas por e-mail. */
  social: SocialLogin | null;
  sync: SyncGateway;
}

export interface SyncProgressDeps {
  cloud: Cloud | null;
  syncStore: SyncStore;
  ids: IdGenerator;
  clock: Clock;
}

export interface SyncResult {
  sent: number;
  received: number;
}

export const SYNC_BATCH = 500;

const toSyncChange = ({ table, id, changedAt, data }: PendingChange): SyncChange => ({ table, id, changedAt, data });

/** Envia o que mudou no aparelho e recebe o que mudou nos outros. */
export class SyncProgress {
  private running: Promise<SyncResult | null> | null = null;

  constructor(private readonly deps: SyncProgressDeps) {}

  /** null = sem conta. Chamadas ao mesmo tempo aproveitam a sincronização em andamento. */
  execute(): Promise<SyncResult | null> {
    this.running ??= this.sync().finally(() => (this.running = null));
    return this.running;
  }

  /** Espera a sincronização em andamento, com ou sem sucesso: trocar de conta no meio misturaria os dados. */
  async idle(): Promise<void> {
    await this.running?.catch(() => undefined);
  }

  private async sync(): Promise<SyncResult | null> {
    const { cloud, syncStore, clock } = this.deps;
    const account = await cloud?.auth.current();
    if (!cloud || !account) return null;

    const deviceId = await this.link(account.id);
    // Envia antes: assim o servidor já resolve os conflitos, e a versão que valeu volta no recebimento.
    const sent = (await this.pushShelved(cloud.sync, account.id)) + (await this.push(cloud.sync, deviceId));
    const received = await this.pull(cloud.sync, deviceId);
    await syncStore.finish(clock.now());
    return { sent, received };
  }

  /** Os dados do aparelho são de uma conta só. Se outra entrou, os da anterior saem, sem perder o que faltava enviar. */
  private async link(accountId: UserId): Promise<string> {
    const { syncStore, ids } = this.deps;
    const state = await syncStore.state();
    if (state.accountId === accountId && state.deviceId !== null) return state.deviceId;
    if (state.accountId !== null) await syncStore.shelve();
    const deviceId = ids.next();
    await syncStore.link(accountId, deviceId);
    return deviceId;
  }

  /** O que esta conta deixou aqui, sem enviar, quando outra entrou no aparelho. */
  private async pushShelved(gateway: SyncGateway, accountId: UserId): Promise<number> {
    let sent = 0;
    for (;;) {
      const shelf = await this.deps.syncStore.shelved(accountId, SYNC_BATCH);
      if (!shelf) return sent;
      await gateway.push(shelf.deviceId, shelf.changes.map(toSyncChange));
      await this.deps.syncStore.unshelve(shelf.changes);
      sent += shelf.changes.length;
    }
  }

  private async push(gateway: SyncGateway, deviceId: string): Promise<number> {
    let sent = 0;
    for (;;) {
      const batch = await this.deps.syncStore.pending(SYNC_BATCH);
      if (batch.length === 0) return sent;
      await gateway.push(deviceId, batch.map(toSyncChange));
      await this.deps.syncStore.confirm(batch);
      sent += batch.length;
    }
  }

  private async pull(gateway: SyncGateway, deviceId: string): Promise<number> {
    let { cursor } = await this.deps.syncStore.state();
    let received = 0;
    for (;;) {
      const page = await gateway.pull(deviceId, cursor, SYNC_BATCH);
      if (page.changes.length > 0) await this.deps.syncStore.apply(page.changes, page.cursor);
      received += page.changes.length;
      cursor = page.cursor;
      if (page.changes.length < SYNC_BATCH) return received;
    }
  }
}
