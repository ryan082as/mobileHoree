import Constants from "expo-constants";
import * as Device from "expo-device";
import * as Notifications from "expo-notifications";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import { getFollowerPushTokens, saveUserPushToken } from "@/services/umkmService";

export const ANDROID_DEFAULT_CHANNEL_ID = "default";
export const ANDROID_GERAI_CHANNEL_ID = "gerai-updates";
const STORE_REMINDER_STORAGE_KEY = "petarasa_store_notif_ids_v1";
let activeQuickPreviewId: string | null = null;

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export interface StoreReminderIds {
  openNotificationId?: string;
  closeNotificationId?: string;
  jamBuka: string;
  jamTutup: string;
  updatedAt: string;
}

export interface PushRegistrationResult {
  token: string | null;
  permissionStatus: string;
  isPhysicalDevice: boolean;
  savedToDatabase: boolean;
  message: string;
}

export interface NotificationPayloadData {
  screen?: string;
  geraiId?: string;
  type?: "gerai_buka" | "gerai_tutup" | "menu_baru" | "local_preview";
  menuNama?: string;
  [key: string]: unknown;
}

async function readReminderMap(): Promise<Record<string, StoreReminderIds>> {
  try {
    const raw =
      Platform.OS === "web"
        ? typeof window !== "undefined"
          ? window.localStorage.getItem(STORE_REMINDER_STORAGE_KEY)
          : null
        : await SecureStore.getItemAsync(STORE_REMINDER_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeReminderMap(map: Record<string, StoreReminderIds>): Promise<void> {
  try {
    const serialized = JSON.stringify(map);
    if (Platform.OS === "web") {
      if (typeof window !== "undefined") {
        window.localStorage.setItem(STORE_REMINDER_STORAGE_KEY, serialized);
      }
      return;
    }
    await SecureStore.setItemAsync(STORE_REMINDER_STORAGE_KEY, serialized);
  } catch {
    // Abaikan kegagalan cache lokal
  }
}

export function parseHourMinute(
  timeStr: string | undefined,
  fallbackHour: number,
  fallbackMinute: number
): { hour: number; minute: number } {
  const match = String(timeStr || "").trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!match) {
    return { hour: fallbackHour, minute: fallbackMinute };
  }
  const hour = Math.min(23, Math.max(0, parseInt(match[1], 10)));
  const minute = Math.min(59, Math.max(0, parseInt(match[2], 10)));
  return { hour, minute };
}

export async function setupAndroidNotificationChannels(): Promise<boolean> {
  if (Platform.OS !== "android") return true;

  try {
    await Notifications.setNotificationChannelAsync(ANDROID_DEFAULT_CHANNEL_ID, {
      name: "Notifikasi petaRasa",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF52B79B",
    });

    await Notifications.setNotificationChannelAsync(ANDROID_GERAI_CHANNEL_ID, {
      name: "Status Gerai & Menu Baru",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 220, 140, 220],
      lightColor: "#FF52B79B",
    });
    return true;
  } catch (err) {
    console.warn("[petaRasa] Gagal membuat Android notification channel:", err);
    return false;
  }
}

export async function ensureLocalNotificationPermission(): Promise<{
  granted: boolean;
  status: string;
  channelReady: boolean;
}> {
  if (Platform.OS === "web") {
    return { granted: false, status: "web-unsupported", channelReady: false };
  }

  const existing = await Notifications.getPermissionsAsync();
  let finalStatus = existing.status;

  if (finalStatus !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }

  const channelReady =
    finalStatus === "granted" ? await setupAndroidNotificationChannels() : false;

  return { granted: finalStatus === "granted", status: finalStatus, channelReady };
}

/**
 * 4-Step Push Token Registration (Modul 6):
 * 1. Validate physical device (Device.isDevice)
 * 2. Configure Android Notification Channels (AndroidImportance.MAX)
 * 3. Check & request notification permissions
 * 4. Fetch ExponentPushToken[...] and upsert into Supabase user_push_tokens
 */
export async function registerForPushNotificationsAsync(options?: {
  userId?: string;
  role?: "pengguna" | "pemilik_umkm";
}): Promise<PushRegistrationResult> {
  if (Platform.OS === "web") {
    return {
      token: null,
      permissionStatus: "web",
      isPhysicalDevice: false,
      savedToDatabase: false,
      message:
        "Browser web tidak mendukung Expo Push Token native. Jalankan di perangkat fisik Android/iOS untuk mendaftarkan ExponentPushToken.",
    };
  }

  if (!Device.isDevice) {
    return {
      token: null,
      permissionStatus: "emulator",
      isPhysicalDevice: false,
      savedToDatabase: false,
      message:
        "Push Notification memerlukan perangkat fisik (Android/iOS), bukan emulator/simulator.",
    };
  }

  const existing = await Notifications.getPermissionsAsync();
  let finalStatus = existing.status;

  if (finalStatus !== "granted") {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }

  if (finalStatus !== "granted") {
    return {
      token: null,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      savedToDatabase: false,
      message: "Izin notifikasi ditolak. Aktifkan izin notifikasi di pengaturan perangkat Anda.",
    };
  }

  await setupAndroidNotificationChannels();

  const projectId =
    Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;

  if (!projectId) {
    return {
      token: null,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      savedToDatabase: false,
      message: "EAS projectId tidak ditemukan pada app.json (extra.eas.projectId).",
    };
  }

  try {
    const tokenResponse = await Notifications.getExpoPushTokenAsync({ projectId });
    const token = tokenResponse.data;
    let savedToDatabase = false;

    if (options?.userId && options?.role && token) {
      try {
        await saveUserPushToken(options.userId, options.role, token, Platform.OS);
        savedToDatabase = true;
      } catch (dbErr: any) {
        return {
          token,
          permissionStatus: finalStatus,
          isPhysicalDevice: true,
          savedToDatabase: false,
          message: `Token berhasil diambil, namun belum tersimpan ke Supabase: ${
            dbErr?.message || "jalankan 001_create_tables_and_rls.sql"
          }`,
        };
      }
    }

    return {
      token,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      savedToDatabase,
      message: savedToDatabase
        ? "ExponentPushToken berhasil didaftarkan & disimpan ke Supabase."
        : "ExponentPushToken berhasil diambil dari perangkat.",
    };
  } catch (err: any) {
    return {
      token: null,
      permissionStatus: finalStatus,
      isPhysicalDevice: true,
      savedToDatabase: false,
      message:
        err?.message ||
        "Gagal mengambil ExponentPushToken. Untuk Android SDK 53+, pastikan memakai Development Build dengan Firebase FCM.",
    };
  }
}

/**
 * Schedules daily local notifications for a followed store's opening and closing times,
 * storing the specific notification IDs per gerai so unfollowing cancels ONLY that store.
 */
export async function scheduleStoreOpenCloseReminders(params: {
  geraiId: string;
  namaUsaha: string;
  jamBuka: string;
  jamTutup: string;
}): Promise<{
  scheduled: boolean;
  record: StoreReminderIds | null;
  message: string;
}> {
  if (Platform.OS === "web") {
    return {
      scheduled: false,
      record: null,
      message:
        "Berhasil mengikuti gerai. Jadwal notifikasi lokal harian otomatis aktif saat dibuka di HP Android/iOS.",
    };
  }

  const perm = await ensureLocalNotificationPermission();
  if (!perm.granted) {
    return {
      scheduled: false,
      record: null,
      message:
        "Berhasil mengikuti gerai, namun izin notifikasi belum aktif untuk menjadwalkan pengingat lokal.",
    };
  }

  // Cancel any existing local reminder for this specific store before rescheduling
  await cancelStoreRemindersByGeraiId(params.geraiId);

  const bukaTime = parseHourMinute(params.jamBuka, 8, 0);
  const tutupTime = parseHourMinute(params.jamTutup, 21, 0);

  const openNotificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${params.namaUsaha} Sudah Buka!`,
      body: `Waktunya jajan! ${params.namaUsaha} mulai buka pukul ${params.jamBuka}. Ketuk untuk lihat menu.`,
      sound: true,
      data: {
        screen: `/umkm/${params.geraiId}`,
        geraiId: params.geraiId,
        type: "gerai_buka",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: bukaTime.hour,
      minute: bukaTime.minute,
      ...(Platform.OS === "android" && perm.channelReady
        ? { channelId: ANDROID_GERAI_CHANNEL_ID }
        : {}),
    },
  });

  const closeNotificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: `${params.namaUsaha} Segera Tutup`,
      body: `Info jadwal: ${params.namaUsaha} tutup pukul ${params.jamTutup}. Cek detail gerainya sekarang.`,
      sound: true,
      data: {
        screen: `/umkm/${params.geraiId}`,
        geraiId: params.geraiId,
        type: "gerai_tutup",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: tutupTime.hour,
      minute: tutupTime.minute,
      ...(Platform.OS === "android" && perm.channelReady
        ? { channelId: ANDROID_GERAI_CHANNEL_ID }
        : {}),
    },
  });

  const record: StoreReminderIds = {
    openNotificationId,
    closeNotificationId,
    jamBuka: params.jamBuka,
    jamTutup: params.jamTutup,
    updatedAt: new Date().toISOString(),
  };

  const map = await readReminderMap();
  map[params.geraiId] = record;
  await writeReminderMap(map);

  return {
    scheduled: true,
    record,
    message: `Jadwal notifikasi harian diatur: Buka ${params.jamBuka} & Tutup ${params.jamTutup}.`,
  };
}

/**
 * Cancels ONLY the specific scheduled notifications belonging to a single geraiId.
 */
export async function cancelStoreRemindersByGeraiId(geraiId: string): Promise<boolean> {
  const map = await readReminderMap();
  const record = map[geraiId];
  if (!record) return false;

  if (Platform.OS !== "web") {
    if (record.openNotificationId) {
      await Notifications.cancelScheduledNotificationAsync(record.openNotificationId).catch(() => {});
    }
    if (record.closeNotificationId) {
      await Notifications.cancelScheduledNotificationAsync(record.closeNotificationId).catch(() => {});
    }
  }

  delete map[geraiId];
  await writeReminderMap(map);
  return true;
}

export async function getStoreReminderRecord(geraiId: string): Promise<StoreReminderIds | null> {
  const map = await readReminderMap();
  return map[geraiId] || null;
}

/**
 * Schedules a fast 5-second local notification preview (for live demo of Buka/Tutup alert + Deep Link).
 */
export async function scheduleQuickStoreStatusPreview(params: {
  geraiId: string;
  namaUsaha: string;
  status: "buka" | "tutup";
  delaySeconds?: number;
}): Promise<{ notificationId: string | null; message: string }> {
  const delay = Math.max(1, params.delaySeconds ?? 5);

  if (Platform.OS === "web") {
    return {
      notificationId: null,
      message: "Simulasi notifikasi lokal native hanya muncul di HP Android/iOS (Expo Go / Dev Build).",
    };
  }

  const perm = await ensureLocalNotificationPermission();
  if (!perm.granted) {
    return {
      notificationId: null,
      message: "Izin notifikasi belum diberikan pada perangkat ini.",
    };
  }

  if (activeQuickPreviewId) {
    await Notifications.cancelScheduledNotificationAsync(activeQuickPreviewId).catch(() => {});
    activeQuickPreviewId = null;
  }

  const isBuka = params.status === "buka";
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: isBuka ? `${params.namaUsaha} BUKA!` : `${params.namaUsaha} TUTUP`,
      body: isBuka
        ? `${params.namaUsaha} sudah buka dan siap melayani pesanan Anda. Ketuk untuk melihat menu!`
        : `${params.namaUsaha} sudah tutup untuk hari ini. Sampai jumpa besok!`,
      sound: true,
      data: {
        screen: `/umkm/${params.geraiId}`,
        geraiId: params.geraiId,
        type: isBuka ? "gerai_buka" : "gerai_tutup",
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: new Date(Date.now() + delay * 1000),
      ...(Platform.OS === "android" && perm.channelReady
        ? { channelId: ANDROID_GERAI_CHANNEL_ID }
        : {}),
    },
  });

  activeQuickPreviewId = notificationId;

  return {
    notificationId,
    message: `Notifikasi lokal "${isBuka ? "Gerai Buka" : "Gerai Tutup"}" dijadwalkan dalam ${delay} detik.`,
  };
}

export async function cancelAllLocalReminders(): Promise<void> {
  activeQuickPreviewId = null;
  if (Platform.OS !== "web") {
    await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
    await Notifications.dismissAllNotificationsAsync().catch(() => {});
  }
  await writeReminderMap({});
}

/**
 * Sends remote push notifications via Expo Push API to a list of ExponentPushTokens.
 */
export async function sendExpoPushToTokens(
  tokens: string[],
  payload: {
    title: string;
    body: string;
    data?: NotificationPayloadData;
  }
): Promise<{ sentCount: number; errorMessage?: string }> {
  const validTokens = Array.from(
    new Set(
      tokens
        .map((t) => t.trim())
        .filter((t) => t.startsWith("ExponentPushToken[") || t.startsWith("ExpoPushToken["))
    )
  );

  if (validTokens.length === 0) {
    return { sentCount: 0 };
  }

  const messages = validTokens.map((to) => ({
    to,
    sound: "default",
    channelId: ANDROID_GERAI_CHANNEL_ID,
    title: payload.title,
    body: payload.body,
    data: payload.data || {},
  }));

  try {
    const res = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(messages),
    });

    if (!res.ok) {
      return { sentCount: 0, errorMessage: `Expo Push API HTTP ${res.status}` };
    }

    return { sentCount: validTokens.length };
  } catch (err: any) {
    return { sentCount: 0, errorMessage: err?.message || "Gagal menghubungi Expo Push API." };
  }
}

export async function notifyFollowersStoreStatusChanged(params: {
  geraiId: string;
  namaUsaha: string;
  isBuka: boolean;
  jamBuka: string;
  jamTutup: string;
}): Promise<{ sentCount: number }> {
  const tokens = await getFollowerPushTokens(params.geraiId);
  if (tokens.length === 0) return { sentCount: 0 };

  const result = await sendExpoPushToTokens(tokens, {
    title: params.isBuka ? `${params.namaUsaha} Sekarang BUKA!` : `${params.namaUsaha} Sudah TUTUP`,
    body: params.isBuka
      ? `Gerai yang Anda ikuti sedang buka (${params.jamBuka} - ${params.jamTutup}). Ketuk untuk lihat katalog menu.`
      : `Gerai yang Anda ikuti baru saja tutup. Cek jadwal operasional atau menu untuk besok.`,
    data: {
      screen: `/umkm/${params.geraiId}`,
      geraiId: params.geraiId,
      type: params.isBuka ? "gerai_buka" : "gerai_tutup",
    },
  });

  return { sentCount: result.sentCount };
}

export async function notifyFollowersNewMenu(params: {
  geraiId: string;
  namaUsaha: string;
  menuNama: string;
  menuHarga: number;
}): Promise<{ sentCount: number }> {
  const tokens = await getFollowerPushTokens(params.geraiId);
  if (tokens.length === 0) return { sentCount: 0 };

  const hargaFormatted = "Rp " + params.menuHarga.toLocaleString("id-ID");
  const result = await sendExpoPushToTokens(tokens, {
    title: `Menu Baru di ${params.namaUsaha}!`,
    body: `${params.menuNama} (${hargaFormatted}) kini tersedia. Ketuk untuk melihat detail gerai.`,
    data: {
      screen: `/umkm/${params.geraiId}`,
      geraiId: params.geraiId,
      type: "menu_baru",
      menuNama: params.menuNama,
    },
  });

  return { sentCount: result.sentCount };
}

/**
 * Extracts a safe Expo Router target path from notification payload data.
 * Falls back cleanly to "/" if missing or malformed.
 */
export function extractNotificationRoute(
  data: Record<string, unknown> | undefined | null
): string {
  if (!data || typeof data !== "object") return "/";

  const screen = typeof data.screen === "string" ? data.screen.trim() : "";
  if (screen.startsWith("/") && screen.length > 1) {
    return screen;
  }

  const geraiId = typeof data.geraiId === "string" ? data.geraiId.trim() : "";
  if (geraiId.length > 0) {
    return `/umkm/${geraiId}`;
  }

  return "/";
}
