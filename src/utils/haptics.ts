import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

function vibrateWebFallback(pattern: number | number[]) {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(pattern);
    }
  } catch {
    // Abaikan jika browser tidak mendukung Vibration API
  }
}

export async function triggerTapHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    vibrateWebFallback(12);
    return;
  }
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch {
    // Abaikan pada emulator/perangkat tanpa motor haptik
  }
}

export async function triggerMediumHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    vibrateWebFallback(24);
    return;
  }
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch {
    // Abaikan pada emulator/perangkat tanpa motor haptik
  }
}

export async function triggerSelectionHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    vibrateWebFallback(10);
    return;
  }
  try {
    await Haptics.selectionAsync();
  } catch {
    // Abaikan pada emulator/perangkat tanpa motor haptik
  }
}

export async function triggerSuccessHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    vibrateWebFallback([18, 40, 28]);
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Abaikan pada emulator/perangkat tanpa motor haptik
  }
}

export async function triggerWarningHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    vibrateWebFallback([25, 35, 25]);
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
  } catch {
    // Abaikan pada emulator/perangkat tanpa motor haptik
  }
}

export async function triggerErrorHaptic(): Promise<void> {
  if (Platform.OS === "web") {
    vibrateWebFallback([40, 30, 40]);
    return;
  }
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
  } catch {
    // Abaikan pada emulator/perangkat tanpa motor haptik
  }
}
