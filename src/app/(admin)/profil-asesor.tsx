import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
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
import { getUMKMMilikUser } from "@/services/umkmService";
import { UMKMKulinerData } from "@/types/umkm";
import { styles } from "@/styles/profilStyles";

const BARCODE_PATTERN = [
  3, 1, 2, 4, 1, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 4,
  1, 2, 1, 3, 4, 2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 1, 4,
];

export default function ProfilAsesorScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [loggingOut, setLoggingOut] = useState(false);
  const [ownedStores, setOwnedStores] = useState<UMKMKulinerData[]>([]);
  const [showMemberTicket, setShowMemberTicket] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (!user?.id) return;
      getUMKMMilikUser(user.id)
        .then((stores) => setOwnedStores(stores))
        .catch(() => setOwnedStores([]));
    }, [user?.id])
  );

  const isStoreOwner = ownedStores.length > 0;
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
          ? window.confirm("Apakah Anda yakin ingin keluar?")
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
                onPress={() =>
                  router.canGoBack() ? router.back() : router.replace("/")
                }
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
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION 1: PROFIL PENGGUNA (Matches INSTRUKTUR Card in reference) */}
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
                <Ionicons
                  name={isStoreOwner ? "storefront" : "person"}
                  size={30}
                  color="#111111"
                />
              </View>

              <View style={styles.profileInfoCol}>
                <View style={styles.profileNameRow}>
                  <Text style={styles.profileName}>{namaLengkap}</Text>
                </View>

                <Text style={styles.profileRoleLine}>
                  {isStoreOwner ? "PEMILIK GERAI" : "ASESOR PUBLIK"} • {displayEmail}
                </Text>

                <Text style={styles.profileBio}>
                  {isStoreOwner
                    ? `Gerai terdaftar: ${ownedStores
                        .map((s) => s.namaUsaha)
                        .join(", ")}. Anda dapat mengelola profil usaha, foto, dan daftar menu gerai melalui menu Toko Saya.`
                    : "Pengguna terdaftar petaRasa UMKM. Jelajahi gerai kuliner terverifikasi, periksa standar Halal & Higiene, serta berikan ulasan."}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Logout Action */}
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
              <Ionicons name="log-out-outline" size={17} color="#991B1B" />
            )}
            <Text style={styles.logoutText}>
              {loggingOut ? "MENGELUARKAN..." : "KELUAR DARI AKUN (LOGOUT)"}
            </Text>
          </Pressable>
        </View>

        {/* Footer */}
        <View style={styles.footerBox}>
          <Text style={styles.footerSubtext}>
            © 2026 PetaRasa UMKM • Kebijakan Privasi • Syarat Ketentuan
          </Text>
        </View>
      </ScrollView>

      {/* Digital Member Ticket / Barcode Modal */}
      <Modal
        visible={showMemberTicket}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMemberTicket(false)}
      >
        <View style={styles.ticketModalOverlay}>
          <View style={styles.ticketCardOuter}>
            <View style={styles.ticketCardShadow} />
            <View style={styles.ticketCard}>
              <View style={styles.ticketAvatarBox}>
                <Ionicons
                  name={isStoreOwner ? "storefront" : "person"}
                  size={28}
                  color="#111111"
                />
              </View>

              <View style={styles.ticketTierPill}>
                <Text style={styles.ticketTierText}>
                  {isStoreOwner ? "MITRA UMKM" : "SILVER ASESOR"} • {uidShort}
                </Text>
              </View>

              <View style={styles.ticketStatsRow}>
                <View style={[styles.ticketStatItem, styles.ticketStatBorder]}>
                  <Text style={styles.ticketStatNum}>399</Text>
                  <Text style={styles.ticketStatLabel}>POIN</Text>
                </View>
                <View style={[styles.ticketStatItem, styles.ticketStatBorder]}>
                  <Text style={styles.ticketStatNum}>
                    {isStoreOwner ? ownedStores.length : 2}
                  </Text>
                  <Text style={styles.ticketStatLabel}>GERAI</Text>
                </View>
                <View style={styles.ticketStatItem}>
                  <Text style={styles.ticketStatNum}>100%</Text>
                  <Text style={styles.ticketStatLabel}>VALIDASI</Text>
                </View>
              </View>

              <View style={styles.barcodeWrapper}>
                <View style={styles.barcodeLinesContainer}>
                  {BARCODE_PATTERN.map((barWidth, idx) => (
                    <View
                      key={idx}
                      style={{
                        width: barWidth,
                        height: "100%",
                        backgroundColor: idx % 2 === 0 ? "#111111" : "transparent",
                      }}
                    />
                  ))}
                </View>
                <Text style={styles.barcodeRefreshText}>
                  KODE VERIFIKASI TERINTEGRASI PETARASA
                </Text>
              </View>

              <Text style={styles.ticketFooterTitle}>
                {namaLengkap} • {displayEmail}
              </Text>

              <View style={[styles.shadowBtnOuter, { width: "100%" }]}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [
                    styles.ticketCloseBtn,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={() => setShowMemberTicket(false)}
                >
                  <Text style={styles.ticketCloseText}>TUTUP KARTU DIGITAL</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
