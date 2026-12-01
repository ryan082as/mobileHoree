import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Device from "expo-device";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { getSavedUserPushToken } from "@/services/umkmService";
import {
  cancelAllLocalReminders,
  registerForPushNotificationsAsync,
} from "@/services/notificationService";

interface PushNotificationModalProps {
  visible: boolean;
  onClose: () => void;
}

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export function PushNotificationModal({ visible, onClose }: PushNotificationModalProps) {
  const { user, isStoreOwner } = useAuth();
  const [pushToken, setPushToken] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<string>("BELUM DICEK");
  const [savedToDb, setSavedToDb] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [feedback, setFeedback] = useState<{ type: "info" | "success" | "error"; text: string } | null>(
    null
  );

  const roleValue: "pengguna" | "pemilik_umkm" = isStoreOwner ? "pemilik_umkm" : "pengguna";
  const isPhysicalDevice = Platform.OS !== "web" && Device.isDevice;

  useEffect(() => {
    if (!visible) return;
    setCopied(false);
    setFeedback(null);

    if (user?.id) {
      getSavedUserPushToken(user.id)
        .then((saved) => {
          if (saved) {
            setPushToken(saved);
            setSavedToDb(true);
            setPermissionStatus("TERDAFTAR");
          }
        })
        .catch(() => {});
    }
  }, [visible, user?.id]);

  const handleClose = () => {
    onClose();
  };

  const handleRegisterToken = async () => {
    setLoading(true);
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
      setLoading(false);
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

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <View style={styles.overlay}>
        <View style={styles.modalOuter}>
          <View style={styles.modalShadow} />
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.headerRow}>
                <View style={styles.headerLeft}>
                  <Ionicons name="notifications" size={18} color="#111111" />
                  <Text style={styles.title}>PUSAT NOTIFIKASI</Text>
                </View>
                <Pressable style={styles.closeBtn} onPress={handleClose}>
                  <Ionicons name="close" size={15} color="#111111" />
                  <Text style={styles.closeBtnText}>TUTUP</Text>
                </Pressable>
              </View>

              <Text style={styles.subtitle}>
                {isStoreOwner
                  ? "Notifikasi real-time untuk pemilik gerai & sinkronisasi Expo Push Token."
                  : "Aktifkan Push Token untuk menerima notifikasi Gerai Buka, Gerai Tutup, dan Menu Baru dari gerai yang Anda ikuti."}
              </Text>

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
              <Text style={styles.sectionLabel}>EXPONENT PUSH TOKEN</Text>
              <View style={styles.tokenBox}>
                <Text style={styles.tokenText} selectable>
                  {pushToken ||
                    "Belum ada token terdaftar. Tekan tombol di bawah pada HP fisik Android/iOS."}
                </Text>
              </View>

              {/* Main Buttons */}
              <View style={styles.btnStack}>
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.btnShadow} />
                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      pressed && !loading && styles.btnPressed,
                      loading && { opacity: 0.65 },
                    ]}
                    onPress={handleRegisterToken}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Ionicons name="notifications-outline" size={16} color="#111111" />
                    )}
                    <Text style={styles.btnText}>
                      {loading ? "MENDAFTARKAN TOKEN..." : "AKTIFKAN & DAFTARKAN TOKEN PUSH"}
                    </Text>
                  </Pressable>
                </View>

                {pushToken ? (
                  <View style={styles.shadowBtnOuter}>
                    <View style={styles.btnShadow} />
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
                    <View style={styles.btnShadow} />
                    <Pressable
                      style={({ pressed }) => [styles.dangerOutlineBtn, pressed && styles.btnPressed]}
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
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(17, 17, 17, 0.74)",
    justifyContent: "center",
    padding: 16,
  },
  modalOuter: {
    width: "100%",
    maxWidth: 480,
    maxHeight: "92%",
    alignSelf: "center",
    position: "relative",
    paddingRight: 6,
    paddingBottom: 6,
  },
  modalShadow: {
    position: "absolute",
    top: 6,
    left: 6,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  modalCard: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    padding: 20,
    maxHeight: "100%",
    flexShrink: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 6,
    gap: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.7,
  },
  closeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ECEEEF",
    borderWidth: 1.5,
    borderColor: "#111111",
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  closeBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: "800",
    color: "#111111",
  },
  subtitle: {
    fontSize: 12,
    color: "#555B60",
    lineHeight: 17,
    marginBottom: 14,
  },
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  infoCell: {
    flexBasis: "47%",
    flexGrow: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#111111",
    padding: 9,
  },
  infoLabel: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "800",
    color: "#74787C",
    marginBottom: 2,
  },
  infoValue: {
    fontFamily: MONO_FONT,
    fontSize: 11,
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
    marginBottom: 12,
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
    fontSize: 11.5,
    fontWeight: "700",
    color: "#111111",
    lineHeight: 16,
  },
  sectionLabel: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "800",
    color: "#111111",
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  tokenBox: {
    backgroundColor: "#FFFFFF",
    borderWidth: 2,
    borderColor: "#111111",
    padding: 10,
    marginBottom: 14,
  },
  tokenText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: "#111111",
    lineHeight: 16,
  },
  btnStack: {
    gap: 10,
    marginBottom: 14,
  },
  shadowBtnOuter: {
    position: "relative",
    paddingRight: 3,
    paddingBottom: 3,
  },
  btnShadow: {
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
  dangerOutlineBtn: {
    backgroundColor: "#FEE2E2",
    borderWidth: 2,
    borderColor: "#DC2626",
    paddingVertical: 9,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  btnText: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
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
    padding: 10,
  },
  hintTitle: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: "900",
    color: "#111111",
    marginBottom: 4,
  },
  hintBody: {
    fontSize: 11,
    color: "#555B60",
    marginBottom: 6,
    lineHeight: 15,
  },
  hintCode: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    color: "#1E5647",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#111111",
    padding: 7,
  },
});
