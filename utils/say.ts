import { Alert, Platform } from 'react-native';

/** Shows a message. On the web, Alert.alert shows nothing, so the browser's own box is used. */
export function say(title: string, message?: string) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

/** Asks before something that can't be undone, and runs `yes` only after the person agrees. */
export function confirm(title: string, message: string, action: string, yes: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) yes();
    return;
  }
  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    { text: action, style: 'destructive', onPress: yes },
  ]);
}
