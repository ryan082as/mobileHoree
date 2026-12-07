import { AuthProvider, useAuth } from "@/context/AuthContext";
import {
  extractNotificationRoute,
  registerForPushNotificationsAsync,
  setupAndroidNotificationChannels,
} from "@/services/notificationService";
import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, Platform, Text, View } from "react-native";

function RootLayoutNav() {
  const { session, user, isLoading, isRoleLoading, isStoreOwner } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const [pendingNotificationRoute, setPendingNotificationRoute] = useState<
    string | null
  >(null);
  const lastHandledNotifIdRef = useRef<string | null>(null);
  const registeredUserKeyRef = useRef<string | null>(null);

  const authChecking = isLoading || (Boolean(session) && isRoleLoading);

  // 1. Auto-setup Android Notification Channels & register Push Token once per logged-in user
  useEffect(() => {
    if (authChecking || Platform.OS === "web") return;
    if (!session || !user?.id) {
      registeredUserKeyRef.current = null;
      return;
    }

    const roleKey = `${user.id}:${isStoreOwner ? "pemilik_umkm" : "pengguna"}`;
    if (registeredUserKeyRef.current === roleKey) return;
    registeredUserKeyRef.current = roleKey;

    setupAndroidNotificationChannels().catch(() => {});
    registerForPushNotificationsAsync({
      userId: user.id,
      role: isStoreOwner ? "pemilik_umkm" : "pengguna",
    }).catch(() => {});
  }, [authChecking, session, user?.id, isStoreOwner]);

  // 2. Notification Lifecycle Listeners: Foreground, Background, and Cold-Start
  useEffect(() => {
    if (Platform.OS === "web") return;

    const handleNotificationResponse = (
      response: Notifications.NotificationResponse | null,
    ) => {
      if (!response) return;
      const notifId = response.notification.request.identifier;
      if (notifId && lastHandledNotifIdRef.current === notifId) return;
      lastHandledNotifIdRef.current = notifId;

      const data = response.notification.request.content.data as
        | Record<string, unknown>
        | undefined;
      const targetRoute = extractNotificationRoute(data);
      setPendingNotificationRoute(targetRoute);
    };

    // Foreground listener (notifikasi diterima saat aplikasi terbuka)
    const receivedSub = Notifications.addNotificationReceivedListener(
      (notification) => {
        if (__DEV__) {
          console.log(
            "[petaRasa Notif Foreground]",
            notification.request.content.title,
            notification.request.content.data,
          );
        }
      },
    );

    // Background / Tap listener (notifikasi diketuk dari tray)
    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        handleNotificationResponse(response);
      },
    );

    // Cold-Start check (aplikasi dibuka dari keadaan tertutup lewat ketukan notifikasi)
    Notifications.getLastNotificationResponseAsync()
      .then((lastResponse) => {
        if (lastResponse) {
          handleNotificationResponse(lastResponse);
        }
      })
      .catch(() => {});

    return () => {
      receivedSub.remove();
      responseSub.remove();
    };
  }, []);

  // 3. Route Protection Guard (Auth + Role Isolation)
  useEffect(() => {
    if (authChecking) return;

    const rootSegment = segments[0] as string | undefined;
    const subSegment = (segments as string[])[1];
    const inAuthGroup = rootSegment === "(auth)";
    const isKelolaRoute = rootSegment === "(admin)" && subSegment === "kelola";
    const isEvaluasiRoute = rootSegment === "evaluasi";

    if (!session) {
      if (!inAuthGroup) {
        router.replace("/(auth)/login" as any);
      }
      return;
    }

    if (isStoreOwner) {
      if (!isKelolaRoute) {
        router.replace("/(admin)/kelola" as any);
      }
      return;
    }

    if (inAuthGroup || isKelolaRoute || isEvaluasiRoute) {
      router.replace("/");
    }
  }, [session, authChecking, isStoreOwner, segments, router]);

  // 4. Consume pending Deep Link from notification once auth & role are verified
  useEffect(() => {
    if (authChecking || !session || !pendingNotificationRoute) return;

    const target = pendingNotificationRoute;
    setPendingNotificationRoute(null);

    if (isStoreOwner) {
      router.replace("/(admin)/kelola" as any);
      return;
    }

    const isForbiddenForUser =
      target.startsWith("/(admin)/kelola") || target.startsWith("/evaluasi");
    const safeTarget = isForbiddenForUser ? "/" : target;
    router.push(safeTarget as any);
  }, [authChecking, session, isStoreOwner, pendingNotificationRoute, router]);

  if (authChecking) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#489347",
          padding: 24,
        }}
      >
        <StatusBar style="light" />
        <View
          style={{
            backgroundColor: "transparent",
            marginBottom: 20,
          }}
        >
          <Image
            source={require("@/assets/images/petarasa-logo.png")}
            style={{ width: 96, height: 96 }}
            resizeMode="contain"
          />
        </View>
        <ActivityIndicator size="large" color="#ffffff" />
        <Text
          style={{
            color: "#E9F5E8",
            fontSize: 13,
            marginTop: 14,
            fontWeight: "600",
          }}
        >
          Memeriksa sesi autentikasi petaRasa...
        </Text>
      </View>
    );
  }

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: "#489347",
          },
          headerTintColor: "#ffffff",
          headerTitleStyle: {
            fontWeight: "bold",
          },
          contentStyle: {
            backgroundColor: "#F3F7F2",
          },
        }}
      >
        <Stack.Screen
          name="(auth)/login"
          options={{
            headerShown: false,
            title: "Masuk petaRasa",
          }}
        />

        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
            title: "petaRasa",
          }}
        />

        <Stack.Screen
          name="umkm/[id]"
          options={{
            headerShown: false,
            title: "Detail Gerai Kuliner",
          }}
        />

        <Stack.Screen
          name="(admin)/kelola"
          options={{
            headerShown: false,
            title: "Kelola Gerai UMKM",
          }}
        />

        <Stack.Screen
          name="(admin)/profil-asesor"
          options={{
            headerShown: false,
            title: "Profil Pengguna",
          }}
        />

        <Stack.Screen
          name="about"
          options={{
            headerShown: false,
            title: "Profil Tim Pengembang",
            headerBackTitle: "Beranda",
          }}
        />

        <Stack.Screen
          name="evaluasi/index"
          options={{
            headerShown: false,
            title: "Evaluasi Mandiri UMKM",
          }}
        />

        <Stack.Screen
          name="docs/[...slug]"
          options={{
            headerShown: false,
            title: "SOP & Regulasi Kuliner",
          }}
        />

        <Stack.Screen
          name="notifikasi/index"
          options={{
            headerShown: false,
            title: "Notifikasi petaRasa",
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );
}
