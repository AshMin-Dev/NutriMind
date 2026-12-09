import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const works = Platform.OS !== 'web';

/** A tiny tap under the thumb for small changes: a tick, a step, plus or minus. */
export function feelTap() {
  if (works) Haptics.selectionAsync().catch(() => {});
}

/** A firmer bump when something is done: a step finished, food put away. */
export function feelDone() {
  if (works) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
}
