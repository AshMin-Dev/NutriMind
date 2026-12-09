import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Reminders are planned on the phone itself. No server is involved, and the web version has none.
const works = Platform.OS !== 'web';
const CHANNEL = 'kitchen';

if (works) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
}

/** Asks only once; later it just returns what the user chose. */
export async function mayNotify(): Promise<boolean> {
  if (!works) return false;
  try {
    if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Kitchen', importance: Notifications.AndroidImportance.HIGH });
    const now = await Notifications.getPermissionsAsync();
    return now.granted || (now.canAskAgain && (await Notifications.requestPermissionsAsync()).granted);
  } catch {
    return false;
  }
}

async function plan(identifier: string, title: string, body: string, date: Date, page: string) {
  await Notifications.scheduleNotificationAsync({
    identifier,
    content: { title, body, sound: true, data: { page } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
  });
}

const timerId = (dishId: string, step: number) => `timer:${dishId}:${step}`;

export async function planTimer(dishId: string, step: number, title: string, end: number) {
  if (!(await mayNotify())) return;
  await plan(timerId(dishId, step), 'Time’s up', title, new Date(end), '').catch(() => {});
}

export async function stopTimer(dishId: string, step: number) {
  if (works) await Notifications.cancelScheduledNotificationAsync(timerId(dishId, step)).catch(() => {});
}

/** "Milk, eggs and rice", or "Milk, eggs and 4 more". */
function listText(names: string[]) {
  const shown = names.length > 3 ? [...names.slice(0, 2), `${names.length - 2} more`] : names;
  const text = shown.map((n, i) => (i ? n.toLowerCase() : n)).join(', ');
  return text.replace(/, ([^,]*)$/, ' and $1');
}

/** The next chosen shopping days at the chosen hour. Without chosen days, any day is fine. */
function nextTimes(hour: number, days: number[]) {
  const times: Date[] = [];
  for (let i = 0; i < 15 && times.length < 2; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    date.setHours(hour, 0, 0, 0);
    const far = !times.length || date.getTime() - times[0].getTime() > 2.5 * 86_400_000;
    if (date.getTime() > Date.now() + 60_000 && (days.length ? days.includes(date.getDay()) : far)) times.push(date);
  }
  return times;
}

/** Plans a reminder for the user's time and one more later. An empty list removes them. */
export async function planLowFood(names: string[], hour: number, days: number[]) {
  if (!works) return;
  try {
    await Promise.all(['low:1', 'low:2'].map((id) => Notifications.cancelScheduledNotificationAsync(id)));
    if (!names.length || !(await Notifications.getPermissionsAsync()).granted) return;
    const body = `${listText(names)} ${names.length > 1 ? 'are' : 'is'} almost gone. Tap to see your list.`;
    const [first, second] = nextTimes(hour, days);
    if (first) await plan('low:1', 'Going shopping?', body, first, '/grocery');
    if (second) await plan('low:2', 'Still running low', body, second, '/grocery');
  } catch {
    // A missed reminder must never stop the app.
  }
}

export function onNotificationTap(open: (page: string) => void) {
  if (!works) return () => {};
  const go = (response: Notifications.NotificationResponse | null) => {
    const page = response?.notification.request.content.data?.page;
    if (typeof page === 'string' && page) open(page);
  };
  const listener = Notifications.addNotificationResponseReceivedListener(go);
  return () => listener.remove();
}
