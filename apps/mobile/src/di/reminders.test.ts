import type { Reminder } from '@hitaru/core';
import * as Notifications from 'expo-notifications';
import { createReminderScheduler, onReminderOpened } from './reminders';

const mockPending = new Map<string, { identifier: string; content: object }>();

jest.mock('expo-notifications', () => ({
  IosAuthorizationStatus: { PROVISIONAL: 3 },
  AndroidImportance: { DEFAULT: 5 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn(async () => ({ granted: true })),
  requestPermissionsAsync: jest.fn(async () => ({ granted: true })),
  getAllScheduledNotificationsAsync: jest.fn(async () => [...mockPending.values()]),
  scheduleNotificationAsync: jest.fn(async (n) => void mockPending.set(n.identifier, n)),
  cancelScheduledNotificationAsync: jest.fn(async (id) => void mockPending.delete(id)),
  getLastNotificationResponse: jest.fn(() => null),
  clearLastNotificationResponse: jest.fn(),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

const reminder = (id: string, hour: number): Reminder => ({
  id, kind: 'training', fireAt: new Date(2026, 11, 21, hour), title: id, body: 'x',
});
const schedule = jest.mocked(Notifications.scheduleNotificationAsync);

beforeEach(() => {
  mockPending.clear();
  jest.clearAllMocks();
});

it('troca só o que mudou', async () => {
  const scheduler = createReminderScheduler();
  await scheduler.replaceAll([reminder('a', 8), reminder('b', 9), reminder('c', 10)]);
  schedule.mockClear();
  await scheduler.replaceAll([reminder('a', 8), reminder('b', 11)]);
  expect(schedule.mock.calls.map(([n]) => n.identifier)).toEqual(['b']);
  expect(schedule.mock.calls[0]?.[0].trigger).toMatchObject({ type: 'date', date: new Date(2026, 11, 21, 11) });
  expect([...mockPending.keys()]).toEqual(['a', 'b']);
});

it('sem permissão não agenda nada', async () => {
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ granted: false } as never);
  await createReminderScheduler().replaceAll([reminder('a', 8)]);
  expect(schedule).not.toHaveBeenCalled();
});

it('o aviso que abriu o app leva à tela dele uma vez só', () => {
  const response = { notification: { request: { content: { data: { kind: 'challenge' } } } } };
  jest.mocked(Notifications.getLastNotificationResponse).mockReturnValueOnce(response as never);
  const open = jest.fn();
  onReminderOpened(open);
  expect(open).toHaveBeenCalledWith('challenge');
  expect(Notifications.clearLastNotificationResponse).toHaveBeenCalled();
});
