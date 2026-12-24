import type { Reminder, ReminderKind, ReminderScheduler } from '@hitaru/core';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL = 'reminders';

const isAllowed = ({ granted, ios }: Notifications.NotificationPermissionsStatus) =>
  granted || ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;

const contentOf = ({ kind, title, body, fireAt }: Reminder) => ({ title, body, data: { kind, fireAt: fireAt.getTime() } });

type Content = Pick<Notifications.NotificationContent, 'title' | 'body' | 'data'>;

const sameContent = (a: Content, b: Content) =>
  a.title === b.title && a.body === b.body && a.data?.fireAt === b.data?.fireAt;

/** Notificações locais: agendadas no próprio aparelho, sem servidor. */
class ExpoReminderScheduler implements ReminderScheduler {
  readonly supported = true;

  permitted = async () => isAllowed(await Notifications.getPermissionsAsync());

  async requestPermission(): Promise<boolean> {
    // O Android 13+ só pergunta depois que existe um canal.
    await this.ensureChannel();
    return (await this.permitted()) || isAllowed(await Notifications.requestPermissionsAsync());
  }

  /** Agenda antes de cancelar, e só o que mudou: o sistema pode suspender o app no meio. */
  async replaceAll(reminders: Reminder[]): Promise<void> {
    if (!(await this.permitted())) return;
    await this.ensureChannel();
    const known = await Notifications.getAllScheduledNotificationsAsync();
    const contents = new Map(known.map((n) => [n.identifier, n.content]));
    for (const reminder of reminders) {
      const content = contentOf(reminder);
      const current = contents.get(reminder.id);
      contents.delete(reminder.id);
      if (current && sameContent(current, content)) continue;
      await Notifications.scheduleNotificationAsync({
        identifier: reminder.id,
        content,
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: reminder.fireAt, channelId: CHANNEL },
      });
    }
    for (const id of contents.keys()) await Notifications.cancelScheduledNotificationAsync(id);
  }

  private async ensureChannel(): Promise<void> {
    if (Platform.OS !== 'android') return;
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Lembretes',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

export function createReminderScheduler(): ReminderScheduler {
  Notifications.setNotificationHandler({
    // Com o app aberto, só o treino interessa: a pessoa já está aqui para os outros.
    handleNotification: async ({ request }) => {
      const show = request.content.data?.kind === 'training';
      return { shouldShowBanner: show, shouldShowList: show, shouldPlaySound: show, shouldSetBadge: false };
    },
  });
  return new ExpoReminderScheduler();
}

/** Chama `open` quando a pessoa toca num aviso, inclusive no que abriu o app. */
export function onReminderOpened(open: (kind: ReminderKind) => void): () => void {
  const handle = (response: Notifications.NotificationResponse | null) => {
    const kind = response?.notification.request.content.data?.kind;
    if (!kind) return;
    Notifications.clearLastNotificationResponse();
    open(kind as ReminderKind);
  };
  handle(Notifications.getLastNotificationResponse());
  const subscription = Notifications.addNotificationResponseReceivedListener(handle);
  return () => subscription.remove();
}
