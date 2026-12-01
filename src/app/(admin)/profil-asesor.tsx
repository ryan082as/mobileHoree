import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "@/context/AuthContext";
import { getFollowedGeraiIds } from "@/services/umkmService";
import { PushNotificationModal } from "@/components/PushNotificationModal";
import { styles } from "@/styles/profilStyles";

interface TableRowItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel: string;
  danger?: boolean;
  onPress: () => void;
}

export default function ProfilPenggunaScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [loggingOut, setLoggingOut] = useState(false);
  const [followedCount, setFollowedCount] = useState<number>(0);
  const [notifModalOpen, setNotifModalOpen] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!user?.id) return;
      getFollowedGeraiIds(user.id)
        .then((ids) => setFollowedCount(ids.length))
        .catch(() => setFollowedCount(0));
    }, [user?.id])
  );

  const namaLengkap =
    user?.user_metadata?.nama_lengkap ||
    user?.email?.split("@")[0] ||
    "Pengguna petaRasa";
  const displayEmail = user?.email || "pengguna@petarasa.id";
  const uidShort = user?.id ? user.id.slice(0, 8).toUpperCase() : "GUEST";

  const performSignOut = async () => {
    setLoggingOut(true);
    try {
      await signOut();
      router.replace("/(auth)/login" as any);
    } catch (err: any) {
      Alert.alert("Gagal Keluar", err?.message || "Terjadi kesalahan saat logout.");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined"
          ? window.confirm("Apakah Anda yakin ingin keluar dari akun Anda?")
          : true;
      if (confirmed) {
        performSignOut();
      }
      return;
    }

    Alert.alert("Konfirmasi Keluar", "Apakah Anda yakin ingin keluar dari sesi ini?", [
      { text: "Batal", style: "cancel" },
      {
        text: "Keluar",
        style: "destructive",
        onPress: performSignOut,
      },
    ]);
  };

  const accountRows: TableRowItem[] = [
    {
      id: "notif",
      icon: "notifications-outline",
      title: "Pusat Notifikasi & Push Token",
      description:
        "Aktifkan ExponentPushToken untuk notifikasi Gerai Buka/Tutup dan Menu Baru.",
      actionLabel: "BUKA",
      onPress: () => {
        setNotifModalOpen(true);
      },
    },
    {
      id: "about",
      icon: "people-outline",
      title: "Tim Pengembang",
      description: "Informasi proyek petaRasa UMKM — Laboratorium Informatika UMM.",
      actionLabel: "INFO",
      onPress: () => {
        router.push("/about");
      },
    },
    {
      id: "bantuan",
      icon: "headset-outline",
      title: "Pusat Bantuan Admin",
      description: "Hubungi pembuat aplikasi jika ingin mendaftarkan akun Pemilik UMKM.",
      actionLabel: "KONTAK",
      onPress: () => {
        Alert.alert(
          "Hubungi Admin petaRasa",
          "Email: admin@petarasa.id\nWhatsApp: +62 812-3456-7890\nLaboratorium Informatika UMM"
        );
      },
    },
    {
      id: "logout-row",
      icon: "log-out-outline",
      title: "Keluar dari Akun",
      description: "Akhiri sesi aktif dan hapus sesi autentikasi dari perangkat ini.",
      actionLabel: "KELUAR",
      danger: true,
      onPress: handleLogout,
    },
  ];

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
                onPress={() => {
                  if (router.canGoBack()) router.back();
                  else router.replace("/");
                }}
              >
                <Ionicons name="arrow-back" size={14} color="#111111" />
                <Text style={styles.navBtnText}>KEMBALI</Text>
              </Pressable>
            </View>

            {!isCompact && (
              <View style={styles.navBrandRow}>
                <Image
                  source={require("@/assets/images/petarasa-logo.png")}
                  style={styles.navLogo}
                  resizeMode="contain"
                />
                <Text style={styles.navBrandText}>AKUN SAYA</Text>
              </View>
            )}
          </View>

          <View style={styles.navRight}>
            <View style={styles.shadowBtnOuter}>
              <View style={styles.shadowBtnBackdrop} />
              <Pressable
                style={({ pressed }) => [styles.navPrimaryBtn, pressed && styles.btnPressed]}
                onPress={() => {
                  setNotifModalOpen(true);
                }}
              >
                <Ionicons name="notifications-outline" size={14} color="#111111" />
                <Text style={styles.navBtnText}>NOTIF</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionHeading}>PROFIL PENGGUNA</Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            <View
              style={[
                styles.profileCardBody,
                isCompact && styles.profileCardBodyCompact,
              ]}
            >
              <View style={styles.avatarCircle}>
                <Ionicons name="person" size={30} color="#111111" />
              </View>

              <View style={styles.profileInfoCol}>
                <View style={styles.profileNameRow}>
                  <Text style={styles.profileName}>{namaLengkap}</Text>
                  <View style={styles.profileTierBadge}>
                    <Text style={styles.profileTierBadgeText}>PENGGUNA</Text>
                  </View>
                </View>

                <Text style={styles.profileRoleLine}>
                  ID: {uidShort} • {displayEmail}
                </Text>

                <Text style={styles.profileBio}>
                  Jelajahi gerai kuliner UMKM, ikuti gerai favorit untuk notifikasi buka/tutup &
                  menu baru, serta bagikan ulasan Anda.
                </Text>
              </View>
            </View>

            <View style={styles.statsStrip}>
              <View style={[styles.statCell, styles.statCellBorder]}>
                <Text style={styles.statValue}>{followedCount}</Text>
                <Text style={styles.statLabel}>GERAI DIIKUTI</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>AKTIF</Text>
                <Text style={styles.statLabel}>STATUS AKUN</Text>
              </View>
            </View>
          </View>
        </View>

        <Text style={styles.sectionHeading}>PENGATURAN AKUN</Text>
        <Text style={styles.sectionSubheading}>
          Kelola notifikasi gerai, informasi pengembang, bantuan admin, atau keluar dari akun.
        </Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            <View style={styles.tableColHeader}>
              <Text style={[styles.colHeaderText, styles.colIndex]}>#</Text>
              <Text style={[styles.colHeaderText, styles.colName]}>MENU</Text>
              {!isCompact && (
                <Text style={[styles.colHeaderText, styles.colDesc]}>KETERANGAN</Text>
              )}
              <View style={styles.colAction}>
                <Text style={styles.colHeaderText}>AKSI</Text>
              </View>
            </View>

            {accountRows.map((row, idx) => {
              const isLast = idx === accountRows.length - 1;
              return (
                <Pressable
                  key={row.id}
                  style={[styles.tableRow, isLast && styles.tableRowLast]}
                  onPress={row.onPress}
                >
                  <View style={styles.colIndex}>
                    <View
                      style={[
                        styles.rankSquare,
                        row.danger && styles.rankSquareDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.rankSquareText,
                          row.danger && styles.rankSquareTextDanger,
                        ]}
                      >
                        {idx + 1}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.colName}>
                    <View style={styles.rowTitleGroup}>
                      <Ionicons
                        name={row.icon}
                        size={16}
                        color={row.danger ? "#991B1B" : "#111111"}
                      />
                      <Text
                        style={[
                          styles.rowTitleText,
                          row.danger && styles.rowTitleDanger,
                        ]}
                      >
                        {row.title}
                      </Text>
                    </View>
                    {isCompact && (
                      <Text style={styles.rowDescMobile} numberOfLines={2}>
                        {row.description}
                      </Text>
                    )}
                  </View>

                  {!isCompact && (
                    <View style={styles.colDesc}>
                      <Text style={styles.rowDescText} numberOfLines={2}>
                        {row.description}
                      </Text>
                    </View>
                  )}

                  <View style={styles.colAction}>
                    <View
                      style={[
                        styles.rowActionBtn,
                        row.danger && styles.rowActionBtnDanger,
                      ]}
                    >
                      <Text
                        style={[
                          styles.rowActionText,
                          row.danger && styles.rowActionTextDanger,
                        ]}
                      >
                        {row.actionLabel}
                      </Text>
                      <Ionicons
                        name="arrow-forward"
                        size={12}
                        color={row.danger ? "#991B1B" : "#111111"}
                      />
                    </View>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Bottom Primary Logout Button */}
        <View style={styles.logoutOuter}>
          <View style={styles.logoutShadow} />
          <Pressable
            style={({ pressed }) => [
              styles.logoutBtn,
              pressed && !loggingOut && styles.btnPressed,
              loggingOut && { opacity: 0.65 },
            ]}
            onPress={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <ActivityIndicator size="small" color="#991B1B" />
            ) : (
              <Ionicons name="log-out-outline" size={18} color="#991B1B" />
            )}
            <Text style={styles.logoutText}>
              {loggingOut ? "MENGAKHIRI SESI..." : "KELUAR DARI AKUN (LOGOUT)"}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <PushNotificationModal
        visible={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
      />
    </SafeAreaView>
  );
}
