import { Alert, AlertButton, Platform } from "react-native";

/** Alert.alert does nothing in react-native-web, so use browser dialogs there. */
export function showAlert(title: string, message?: string, buttons?: AlertButton[]) {
  if (Platform.OS !== "web") {
    Alert.alert(title, message, buttons, { cancelable: true });
    return;
  }
  const text = [title, message].filter(Boolean).join("\n\n");
  const cancel = buttons?.find((b) => b.style === "cancel");
  const action = buttons?.find((b) => b.style !== "cancel");
  if (!cancel) {
    window.alert(text);
    action?.onPress?.();
  } else if (window.confirm(text)) {
    action?.onPress?.();
  } else {
    cancel.onPress?.();
  }
}
