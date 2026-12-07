import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import * as Device from "expo-device";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import {
  getDaftarUMKM,
  getFollowedGeraiIds,
  getSavedUserPushToken,
  unfollowGerai,
} from "@/services/umkmService";
import {
  cancelAllLocalReminders,
  cancelStoreRemindersByGeraiId,
  registerForPushNotificationsAsync,
} from "@/services/notificationService";
import { UMKMKulinerData } from "@/types/umkm";

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export default function NotifikasiScreen() {
  const router = useRouter();
  const { user, isStoreOwner } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [pushToken, setPushToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<string>("BELUM DICEK");
  const [savedToDb, setSavedToDb] = useState<boolean>(false);
  const [loadingToken, setLoadingToken] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{
    type: "info" | "success" | "error";
    text: string;
  } | null>(null);

  const [followedStores, setFollowedStores] = useState<UMKMKulinerData[]>([]);
  const [loadingFollowed, setLoadingFollowed] = useState<boolean>(true);
  const [unfollowingId, setUnfollowingId] = useState<string | null>(null);

  const roleValue: "pengguna" | "pemilik_umkm" = isStoreOwner ? "pemilik_umkm" : "pengguna";
  const isPhysicalDevice = Platform.OS !== "web" && Device.isDevice;

  const loadNotificationData = useCallback(async () => {
    if (!user?.id) return;
    setLoadingFollowed(true);
    try {
      const [savedToken, allStores, followedIds] = await Promise.all([
        getSavedUserPushToken(user.id).catch(() => null),
        getDaftarUMKM().catch(() => [] as UMKMKulinerData[]),
        getFollowedGeraiIds(user.id).catch(() => [] as string[]),
      ]);

      if (savedToken) {
        setPushToken(savedToken);
        setSavedToDb(true);
        setPermissionStatus("TERDAFTAR");
      }

      const followedSet = new Set(followedIds);
      setFollowedStores(allStores.filter((store) => followedSet.has(store.id)));
    } finally {
      setLoadingFollowed(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      setCopied(false);
      loadNotificationData();
    }, [loadNotificationData])
  );

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const handleRegisterToken = async () => {
    setLoadingToken(true);
    setFeedback(null);
    setCopied(false);

    try {
      const result = await registerForPushNotificationsAsync({
        userId: user?.id,
        role: roleValue,
      });

      setPermissionStatus(result.permissionStatus.toUpperCase());
      if (result.token) {
        setPushToken(result.token);
        setSavedToDb(result.savedToDatabase);
        setFeedback({
          type: result.savedToDatabase ? "success" : "info",
          text: result.message,
        });
      } else {
        setFeedback({ type: "error", text: result.message });
      }
    } catch (err: any) {
      setFeedback({
        type: "error",
        text: err?.message || "Gagal mendaftarkan Push Notification Token.",
      });
    } finally {
      setLoadingToken(false);
    }
  };

  const handleCopyToken = async () => {
    if (!pushToken) return;
    await Clipboard.setStringAsync(pushToken);
    setCopied(true);
    setFeedback({
      type: "success",
      text: "ExponentPushToken berhasil disalin! Tempel ke expo.dev/notifications untuk uji Remote Push.",
    });
  };

  const handleClearSchedules = async () => {
    await cancelAllLocalReminders();
    setFeedback({
      type: "info",
      text: "Semua jadwal notifikasi lokal di perangkat ini telah dibersihkan.",
    });
  };

  const handleUnfollow = async (store: UMKMKulinerData) => {
    if (!user?.id || unfollowingId) return;
    setUnfollowingId(store.id);
    try {
      await unfollowGerai(store.id, user.id);
      await cancelStoreRemindersByGeraiId(store.id);
      setFollowedStores((prev) => prev.filter((item) => item.id !== store.id));
      setFeedback({
        type: "info",
        text: `Berhenti mengikuti ${store.namaUsaha}. Jadwal notifikasi gerai ini telah dibatalkan.`,
      });
    } catch (err: any) {
      Alert.alert("Gagal", err?.message || "Tidak dapat berhenti mengikuti gerai.");
    } finally {
      setUnfollowingId(null);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Sticky Top Navbar */}
      <View style={styles.navbar}>
        <View style={styles.navbarInner}>
          <View style={styles.navLeft}>
            <View style={styles.shadowBtnOuter}>
              <View style={styles.shadowBtnBackdrop} />
              <Pressable
                style={({ pressed }) => [styles.navBackBtn, pressed && styles.btnPressed]}
                onPress={handleBack}
              >
                <Ionicons name="arrow-back" size={14} color="#111111" />
                <Text style={styles.btnText}>KEMBALI</Text>
              </Pressable>
            </View>

            {!isCompact && (
              <View style={styles.navBrandRow}>
                <Image
                  source={require("@/assets/images/petarasa-logo.png")}
                  style={styles.navLogo}
                  resizeMode="contain"
                />
                <Text style={styles.navBrandText}>NOTIFIKASI PETARASA</Text>
              </View>
            )}
          </View>

          <View style={styles.navRoleBadge}>
            <Ionicons name="notifications" size={13} color="#111111" />
            <Text style={styles.navRoleText}>
              {isStoreOwner ? "PEMILIK UMKM" : "PENGGUNA"}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION 1: PUSAT NOTIFIKASI & PUSH TOKEN */}
        <Text style={styles.sectionHeading}>PUSAT NOTIFIKASI</Text>
        <Text style={styles.sectionSubheading}>
          Aktifkan Push Token untuk menerima notifikasi Gerai Buka, Gerai Tutup, dan Menu Baru dari
          gerai yang Anda ikuti.
        </Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            {/* Status Grid */}
            <View style={styles.infoGrid}>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>PERANGKAT</Text>
                <Text style={styles.infoValue}>
                  {Platform.OS === "web"
                    ? "WEB BROWSER"
                    : isPhysicalDevice
                      ? `HP FISIK (${Platform.OS.toUpperCase()})`
                      : "EMULATOR"}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>ROLE AKUN</Text>
                <Text style={styles.infoValue}>
                  {isStoreOwner ? "PEMILIK UMKM" : "PENGGUNA"}
                </Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>STATUS IZIN</Text>
                <Text style={styles.infoValue}>{permissionStatus}</Text>
              </View>
              <View style={styles.infoCell}>
                <Text style={styles.infoLabel}>DATABASE</Text>
                <Text style={styles.infoValue}>
                  {savedToDb ? "TERSIMPAN" : "BELUM SINKRON"}
                </Text>
              </View>
            </View>

            {/* Feedback Banner */}
            {feedback ? (
              <View
                style={[
                  styles.feedbackBox,
                  feedback.type === "success" && styles.feedbackSuccess,
                  feedback.type === "error" && styles.feedbackError,
                ]}
              >
                <Ionicons
                  name={
                    feedback.type === "success"
                      ? "checkmark-circle"
                      : feedback.type === "error"
                        ? "alert-circle"
                        : "information-circle"
                  }
                  size={16}
                  color={
                    feedback.type === "error"
                      ? "#991B1B"
                      : feedback.type === "success"
                        ? "#1E5647"
                        : "#111111"
                  }
                />
                <Text
                  style={[
                    styles.feedbackText,
                    feedback.type === "error" && { color: "#991B1B" },
                  ]}
                >
                  {feedback.text}
                </Text>
              </View>
            ) : null}

            {/* Token Display */}
            <Text style={styles.fieldLabel}>EXPONENT PUSH TOKEN</Text>
            <View style={styles.tokenBox}>
              <Text style={styles.tokenText} selectable>
                {pushToken ||
                  "Belum ada token terdaftar. Tekan tombol di bawah pada HP fisik Android/iOS."}
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.btnStack}>
              <View style={styles.shadowBtnOuter}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && !loadingToken && styles.btnPressed,
                    loadingToken && { opacity: 0.65 },
                  ]}
                  onPress={handleRegisterToken}
                  disabled={loadingToken}
                >
                  {loadingToken ? (
                    <ActivityIndicator size="small" color="#111111" />
                  ) : (
                    <Ionicons name="notifications-outline" size={16} color="#111111" />
                  )}
                  <Text style={styles.btnText}>
                    {loadingToken ? "MENDAFTARKAN TOKEN..." : "AKTIFKAN & DAFTARKAN TOKEN PUSH"}
                  </Text>
                </Pressable>
              </View>

              {pushToken ? (
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={({ pressed }) => [styles.outlineBtn, pressed && styles.btnPressed]}
                    onPress={handleCopyToken}
                  >
                    <Ionicons
                      name={copied ? "checkmark-done" : "copy-outline"}
                      size={15}
                      color="#111111"
                    />
                    <Text style={styles.btnText}>
                      {copied ? "TOKEN TERSALIN!" : "SALIN EXPONENT PUSH TOKEN"}
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              {!isStoreOwner ? (
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={({ pressed }) => [styles.dangerBtn, pressed && styles.btnPressed]}
                    onPress={handleClearSchedules}
                  >
                    <Ionicons name="trash-outline" size={14} color="#991B1B" />
                    <Text style={[styles.btnText, { color: "#991B1B" }]}>
                      BERSIHKAN SEMUA JADWAL LOKAL
                    </Text>
                  </Pressable>
                </View>
              ) : null}
            </View>

            {/* Remote Push Test Hint */}
            <View style={styles.hintBox}>
              <Text style={styles.hintTitle}>UJI REMOTE PUSH (EXPO.DEV/NOTIFICATIONS)</Text>
              <Text style={styles.hintBody}>
                Contoh payload Data JSON untuk deep linking otomatis ke halaman detail gerai:
              </Text>
              <Text style={styles.hintCode} selectable>
                {`{ "screen": "/umkm/11111111-1111-4111-8111-111111111101", "type": "menu_baru" }`}
              </Text>
            </View>
          </View>
        </View>

        {/* SECTION 2: GERAI YANG DIIKUTI */}
        <Text style={styles.sectionHeading}>GERAI YANG DIIKUTI ({followedStores.length})</Text>
        <Text style={styles.sectionSubheading}>
          Daftar gerai yang aktif mengirim notifikasi jadwal buka/tutup dan menu baru ke akun Anda.
        </Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            {loadingFollowed ? (
              <View style={styles.emptyBox}>
                <ActivityIndicator size="small" color="#52B79B" />
                <Text style={styles.emptyText}>MEMUAT DAFTAR GERAI DIIKUTI...</Text>
              </View>
            ) : followedStores.length === 0 ? (
              <View style={styles.emptyBox}>
                <Ionicons name="notifications-off-outline" size={34} color="#74787C" />
                <Text style={styles.emptyText}>
                  BELUM ADA GERAI YANG DIIKUTI. BUKA DETAIL GERAI LALU TEKAN &quot;IKUTI GERAI&quot;.
                </Text>
              </View>
            ) : (
              followedStores.map((store, idx) => {
                const isLast = idx === followedStores.length - 1;
                const isBusy = unfollowingId === store.id;
                return (
                  <View
                    key={store.id}
                    style={[styles.followedRow, isLast && styles.followedRowLast]}
                  >
                    <Pressable
                      style={styles.followedInfo}
                      onPress={() => router.push(`/umkm/${store.id}`)}
                    >
                      <Text style={styles.followedName}>{store.namaUsaha}</Text>
                      <View style={styles.followedMetaRow}>
                        <View
                          style={store.isBuka ? styles.openBadge : styles.closedBadge}
                        >
                          <Text
                            style={
                              store.isBuka ? styles.openBadgeText : styles.closedBadgeText
                            }
                          >
                            {store.isBuka ? "BUKA" : "TUTUP"} • {store.jamBuka} - {store.jamTutup}
                          </Text>
                        </View>
                        <Text style={styles.followedCategory}>{store.kategori}</Text>
                      </View>
                    </Pressable>

                    <View style={styles.followedActions}>
                      <Pressable
                        style={styles.smallOutlineBtn}
                        onPress={() => router.push(`/umkm/${store.id}`)}
                      >
                        <Text style={styles.smallBtnText}>DETAIL</Text>
                      </Pressable>

                      <Pressable
                        style={[styles.smallDangerBtn, isBusy && { opacity: 0.6 }]}
                        onPress={() => handleUnfollow(store)}
                        disabled={isBusy}
                      >
                        {isBusy ? (
                          <ActivityIndicator size="small" color="#991B1B" />
                        ) : (
                          <Text style={[styles.smallBtnText, { color: "#991B1B" }]}>
                            BERHENTI
                          </Text>
                        )}
                      </Pressable>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E4E6E8",
  },
  navbar: {
    backgroundColor: "#F4F4F4",
    borderBottomWidth: 2,
    borderBottomColor: "#111111",
    width: "100%",
    zIndex: 20,
  },
  navbarInner: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  navLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  navBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navLogo: {
    width: 30,
    height: 30,
  },
  navBrandText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 1,
  },
  navBackBtn: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  navRoleBadge: {
    backgroundColor: "#52B79B",
    borderWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  navRoleText: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "900",
    color: "#111111",
  },
  scrollContent: {
    width: "100%",
    maxWidth: 960,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 56,
  },
  sectionHeading: {
    fontSize: 20,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.9,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  sectionSubheading: {
    fontSize: 13,
    color: "#555B60",
    lineHeight: 19,
    marginBottom: 14,
  },
  cardOuter: {
    position: "relative",
    paddingRight: 5,
    paddingBottom: 5,
    marginBottom: 28,
  },
  cardShadowBackdrop: {
    position: "absolute",
    top: 5,
    left: 5,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  card: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    padding: 20,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 14,
  },
  infoCell: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#111111",
    padding: 10,
  },
  infoLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "800",
    color: "#74787C",
    marginBottom: 3,
  },
  infoValue: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    fontWeight: "900",
    color: "#111111",
  },
  feedbackBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#ECEEEF",
    borderWidth: 1.5,
    borderColor: "#111111",
    padding: 10,
    marginBottom: 14,
  },
  feedbackSuccess: {
    backgroundColor: "#DCFCE7",
  },
  feedbackError: {
    backgroundColor: "#FEE2E2",
    borderColor: "#DC2626",
  },
  feedbackText: {
    flex: 1,
    fontSize: 12,
    fontWeight: "700",
    color: "#111111",
    lineHeight: 17,
  },
  fieldLabel: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "800",
    color: "#111111",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  tokenBox: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#111111",
    padding: 12,
    marginBottom: 16,
  },
  tokenText: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    color: "#111111",
    lineHeight: 17,
  },
  btnStack: {
    gap: 10,
    marginBottom: 16,
  },
  shadowBtnOuter: {
    position: "relative",
    paddingRight: 3,
    paddingBottom: 3,
  },
  shadowBtnBackdrop: {
    position: "absolute",
    top: 3,
    left: 3,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  primaryBtn: {
    backgroundColor: "#52B79B",
    borderWidth: 2,
    borderColor: "#111111",
    paddingVertical: 11,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  outlineBtn: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#111111",
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  dangerBtn: {
    backgroundColor: "#FEE2E2",
    borderWidth: 2,
    borderColor: "#DC2626",
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  btnText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.6,
  },
  btnPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  hintBox: {
    backgroundColor: "#ECEEEF",
    borderWidth: 1.5,
    borderColor: "#111111",
    padding: 12,
  },
  hintTitle: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "900",
    color: "#111111",
    marginBottom: 4,
  },
  hintBody: {
    fontSize: 11.5,
    color: "#555B60",
    marginBottom: 6,
    lineHeight: 16,
  },
  hintCode: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    color: "#1E5647",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#111111",
    padding: 8,
  },
  emptyBox: {
    paddingVertical: 22,
    alignItems: "center",
    gap: 8,
  },
  emptyText: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    color: "#74787C",
    textAlign: "center",
    lineHeight: 17,
  },
  followedRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1.5,
    borderBottomColor: "#D1D5DB",
  },
  followedRowLast: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },
  followedInfo: {
    flex: 1,
    minWidth: 200,
  },
  followedName: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
    textTransform: "uppercase",
    marginBottom: 5,
  },
  followedMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
  },
  openBadge: {
    backgroundColor: "#DCFCE7",
    borderWidth: 1.2,
    borderColor: "#111111",
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  closedBadge: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1.2,
    borderColor: "#DC2626",
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  openBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "900",
    color: "#166534",
  },
  closedBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "900",
    color: "#991B1B",
  },
  followedCategory: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    color: "#74787C",
    fontWeight: "700",
  },
  followedActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  smallOutlineBtn: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#111111",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  smallDangerBtn: {
    backgroundColor: "#FEE2E2",
    borderWidth: 1.5,
    borderColor: "#DC2626",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  smallBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: "900",
    color: "#111111",
  },
});
