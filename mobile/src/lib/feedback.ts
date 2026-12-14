import { Alert, Platform } from 'react-native';

export function showSuccessMessage(message: string, onDismiss: () => void) {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      window.alert(message);
    }
    onDismiss();
    return;
  }

  Alert.alert('Success', message, [{ text: 'OK', onPress: onDismiss }]);
}
