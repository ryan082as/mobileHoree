import React, { useEffect } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { ActivityIndicator, Image, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "@/context/AuthContext";

function RootLayoutNav() {
  const { session, isLoading, isRoleLoading, isStoreOwner } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  const authChecking = isLoading || (Boolean(session) && isRoleLoading);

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
        <Text style={{ color: "#E9F5E8", fontSize: 13, marginTop: 14, fontWeight: "600" }}>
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
          name="evaluasi/index"
          options={{
            headerShown: false,
            title: "Tambah & Audit Gerai",
          }}
        />

        <Stack.Screen
          name="docs/[...slug]"
          options={{
            headerShown: false,
            title: "Panduan Regulasi & SOP",
            headerBackTitle: "Beranda",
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
