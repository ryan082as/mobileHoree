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
import { TokenManager } from "@/services/tokenManager";
import { UMKMKulinerData } from "@/types/umkm";
import { styles } from "@/styles/profilStyles";

type ActiveTab = "menu" | "layanan" | "token";

interface TableRowItem {
  id: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
  actionLabel: string;
  danger?: boolean;
  onPress: () => void;
}

const BARCODE_PATTERN = [
  3, 1, 2, 4, 1, 3, 1, 2, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 4,
  1, 2, 1, 3, 4, 2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 2, 1, 4,
];

export default function ProfilAsesorScreen() {
  const router = useRouter();
  const { user, session, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [activeTab, setActiveTab] = useState<ActiveTab>("menu");
  const [loggingOut, setLoggingOut] = useState(false);
  const [ownedStores, setOwnedStores] = useState<UMKMKulinerData[]>([]);
  const [showMemberTicket, setShowMemberTicket] = useState(false);

  // Persistent Token Manager state (expo-secure-store)
  const [storedToken, setStoredToken] = useState<string | null>(null);
  const [showFullToken, setShowFullToken] = useState(false);
  const [tokenStatusMessage, setTokenStatusMessage] = useState<string>("");

  useFocusEffect(
    useCallback(() => {
      if (!user?.id) return;
      getUMKMMilikUser(user.id)
        .then((stores) => setOwnedStores(stores))
        .catch(() => setOwnedStores([]));

      TokenManager.getToken().then((tok) => {
        setStoredToken(tok);
      });
    }, [user?.id])
  );

  const handleSaveCurrentToken = async () => {
    if (session?.access_token) {
      await TokenManager.saveToken(session.access_token);
      setStoredToken(session.access_token);
      setTokenStatusMessage("Token JWT berhasil disimpan ke SecureStore.");
    } else {
      Alert.alert("Perhatian", "Tidak ada sesi aktif untuk menyimpan token.");
    }
  };

  const handleFetchToken = async () => {
    const token = await TokenManager.getToken();
    setStoredToken(token);
    setTokenStatusMessage(
      token ? "Token JWT berhasil diambil dari SecureStore." : "SecureStore kosong."
    );
  };

  const handleDeleteToken = async () => {
    await TokenManager.deleteToken();
    setStoredToken(null);
    setTokenStatusMessage("Token JWT berhasil dihapus dari SecureStore.");
  };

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

  const menuRows: TableRowItem[] = [
    {
      id: "toko",
      icon: "storefront-outline",
      title: isStoreOwner ? "Toko Saya" : "ID Digital Asesor",
      description: isStoreOwner
        ? `Kelola profil, foto, dan daftar menu gerai (${ownedStores.map((s) => s.namaUsaha).join(", ")}).`
        : "Tampilkan kartu verifikasi digital dan barcode asesor publik petaRasa.",
      actionLabel: "BUKA",
      onPress: () =>
        isStoreOwner ? router.push("/(admin)/kelola") : setShowMemberTicket(true),
    },
    {
      id: "halal",
      icon: "document-text-outline",
      title: "Standar Halal",
      description: "Panduan regulasi sertifikasi Halal MUI & standar bahan pangan UMKM.",
      actionLabel: "LIHAT",
      onPress: () => router.push("/docs/halal"),
    },
    {
      id: "higiene",
      icon: "shield-checkmark-outline",
      title: "Audit Higiene",
      description: "SOP kebersihan dapur, penyimpanan bahan baku, dan sanitasi gerai kuliner.",
      actionLabel: "LIHAT",
      onPress: () => router.push("/docs/higiene"),
    },
    {
      id: "about",
      icon: "people-outline",
      title: "Tim Pengembang",
      description: "Informasi proyek petaRasa UMKM — Laboratorium Informatika UMM.",
      actionLabel: "INFO",
      onPress: () => router.push("/about"),
    },
  ];

  const layananRows: TableRowItem[] = [
    {
      id: "id-digital",
      icon: "card-outline",
      title: "ID Digital & Barcode",
      description: `Kartu identitas digital terdaftar (${uidShort}) untuk verifikasi lapangan.`,
      actionLabel: "BUKA ID",
      onPress: () => setShowMemberTicket(true),
    },
    {
      id: "bpom",
      icon: "checkmark-done-circle-outline",
      title: "Regulasi P-IRT & BPOM",
      description: "Referensi izin edar P-IRT dan BPOM bagi usaha makanan & minuman.",
      actionLabel: "LIHAT",
      onPress: () => router.push("/docs/bpom"),
    },
    ...(isStoreOwner
      ? [
          {
            id: "edit-menu",
            icon: "create-outline" as keyof typeof Ionicons.glyphMap,
            title: "Kelola & Edit Menu",
            description: "Tambah, ubah, atau perbarui daftar menu populer gerai Anda.",
            actionLabel: "KELOLA",
            onPress: () => router.push("/(admin)/kelola"),
          },
        ]
      : []),
    {
      id: "info-akun",
      icon: "settings-outline",
      title: "Detail Kredensial Akun",
      description: `Email: ${displayEmail} • UID: ${uidShort}`,
      actionLabel: "CEK",
      onPress: () =>
        Alert.alert("Info Akun", `Email: ${displayEmail}\nUID: ${user?.id || "-"}`),
    },
    {
      id: "bantuan",
      icon: "headset-outline",
      title: "Pusat Bantuan Admin",
      description: "Hubungi admin@petarasa.id untuk sinkronisasi akun atau pendaftaran gerai.",
      actionLabel: "KONTAK",
      onPress: () =>
        Alert.alert(
          "Hubungi Admin",
          "Email: admin@petarasa.id\nWhatsApp: +62 812-3456-7890\nLaboratorium Informatika UMM"
        ),
    },
    {
      id: "logout-row",
      icon: "log-out-outline",
      title: "Keluar dari Akun",
      description: "Akhiri sesi aktif dan hapus token autentikasi dari perangkat ini.",
      actionLabel: "KELUAR",
      danger: true,
      onPress: handleLogout,
    },
  ];

  const activeRows = activeTab === "menu" ? menuRows : layananRows;

  const activeHeaderTitle =
    activeTab === "menu"
      ? "MENU & AKTIVITAS"
      : activeTab === "layanan"
      ? "LAYANAN APLIKASI"
      : "TOKEN JWT (EXPO SECURESTORE)";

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

          <View style={styles.navRight}>
            <View style={styles.shadowBtnOuter}>
              <View style={styles.shadowBtnBackdrop} />
              <Pressable
                style={({ pressed }) => [styles.navPrimaryBtn, pressed && styles.btnPressed]}
                onPress={() => setShowMemberTicket(true)}
              >
                <Ionicons name="qr-code-outline" size={14} color="#111111" />
                <Text style={styles.navBtnText}>ID DIGITAL</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION 1: PROFIL PENGGUNA (Matches INSTRUKTUR Card in reference) */}
        <Text style={styles.sectionHeading}>
          {isStoreOwner ? "PEMILIK GERAI UMKM" : "PROFIL PENGGUNA"}
        </Text>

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
                  <View style={styles.profileTierBadge}>
                    <Text style={styles.profileTierBadgeText}>
                      {isStoreOwner ? "MITRA UMKM" : "LEVEL V5"}
                    </Text>
                  </View>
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

            {/* 3-Column Metrics Strip */}
            <View style={styles.statsStrip}>
              <View style={[styles.statCell, styles.statCellBorder]}>
                <Text style={styles.statValue}>399</Text>
                <Text style={styles.statLabel}>POIN AUDIT</Text>
              </View>
              <View style={[styles.statCell, styles.statCellBorder]}>
                <Text style={styles.statValue}>
                  {isStoreOwner ? ownedStores.length : 12}
                </Text>
                <Text style={styles.statLabel}>GERAI TERVERIFIKASI</Text>
              </View>
              <View style={styles.statCell}>
                <Text style={styles.statValue}>100%</Text>
                <Text style={styles.statLabel}>REPUTASI</Text>
              </View>
            </View>
          </View>
        </View>

        {/* SECTION 2: AKTIVITAS, LAYANAN & TOKEN (Matches PAPAN PERINGKAT Card in reference) */}
        <Text style={styles.sectionHeading}>AKTIVITAS & LAYANAN AKUN</Text>
        <Text style={styles.sectionSubheading}>
          Akses cepat menu operasional, layanan aplikasi, serta manajemen token JWT terenkripsi.
        </Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            {/* Card Header + 3-Segment Switcher (MENU | LAYANAN | TOKEN JWT) */}
            <View style={styles.tableCardHeader}>
              <View>
                <Text style={styles.tableCardTitle}>{activeHeaderTitle}</Text>
                <Text style={styles.tableCardMeta}>
                  ID: {uidShort} • {isStoreOwner ? "Sertifikasi Mitra petaRasa" : "Silver Member petaRasa"}
                </Text>
              </View>

              <View style={styles.segmentGroup}>
                <Pressable
                  style={[
                    styles.segmentBtn,
                    styles.segmentBtnDivider,
                    activeTab === "menu" && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTab("menu")}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      activeTab === "menu" && styles.segmentBtnTextActive,
                    ]}
                  >
                    MENU
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.segmentBtn,
                    styles.segmentBtnDivider,
                    activeTab === "layanan" && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTab("layanan")}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      activeTab === "layanan" && styles.segmentBtnTextActive,
                    ]}
                  >
                    LAYANAN
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.segmentBtn,
                    activeTab === "token" && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTab("token")}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      activeTab === "token" && styles.segmentBtnTextActive,
                    ]}
                  >
                    TOKEN JWT
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Tab Content */}
            {activeTab === "token" ? (
              <>
                <View style={styles.tableColHeader}>
                  <Text style={[styles.colHeaderText, { flex: 1 }]}>
                    PENYIMPANAN KREDENSIAL PERANGKAT (EXPO SECURESTORE)
                  </Text>
                </View>

                <View style={styles.tokenBody}>
                  <View style={styles.tokenStatusRow}>
                    <Text style={styles.tokenDesc}>
                      Token autentikasi JWT disimpan secara persisten di hardware-encrypted
                      SecureStore perangkat.
                    </Text>
                    <View
                      style={[
                        styles.tokenPill,
                        storedToken ? styles.tokenPillSaved : styles.tokenPillEmpty,
                      ]}
                    >
                      <Text
                        style={[
                          styles.tokenPillText,
                          !storedToken && styles.tokenBtnTextDanger,
                        ]}
                      >
                        {storedToken ? "TERSIMPAN" : "KOSONG"}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.tokenValueBox}>
                    <View style={styles.tokenValueHeader}>
                      <Text style={styles.tokenValueLabel}>NILAI TOKEN TERSIMPAN</Text>
                      {storedToken && (
                        <Pressable onPress={() => setShowFullToken((prev) => !prev)}>
                          <Text style={styles.tokenToggleText}>
                            {showFullToken ? "SEMBUNYIKAN" : "TAMPILKAN SEMUA"}
                          </Text>
                        </Pressable>
                      )}
                    </View>
                    <Text
                      style={[
                        styles.tokenCodeText,
                        !storedToken && { color: "#74787C" },
                      ]}
                      numberOfLines={showFullToken ? undefined : 2}
                      selectable
                    >
                      {storedToken || "Belum ada token JWT yang tersimpan di SecureStore."}
                    </Text>
                  </View>

                  {tokenStatusMessage ? (
                    <Text style={styles.tokenNoticeText}>• {tokenStatusMessage}</Text>
                  ) : null}

                  <View style={styles.tokenActionsRow}>
                    <View style={[styles.shadowBtnOuter, styles.tokenActionBtnWrap]}>
                      <View style={styles.shadowBtnBackdrop} />
                      <Pressable
                        style={({ pressed }) => [
                          styles.tokenBtnPrimary,
                          pressed && styles.btnPressed,
                        ]}
                        onPress={handleFetchToken}
                      >
                        <Text style={styles.tokenBtnText}>AMBIL TOKEN</Text>
                      </Pressable>
                    </View>

                    <View style={[styles.shadowBtnOuter, styles.tokenActionBtnWrap]}>
                      <View style={styles.shadowBtnBackdrop} />
                      <Pressable
                        style={({ pressed }) => [
                          styles.tokenBtnSecondary,
                          pressed && styles.btnPressed,
                        ]}
                        onPress={handleSaveCurrentToken}
                      >
                        <Text style={styles.tokenBtnText}>SIMPAN SESI</Text>
                      </Pressable>
                    </View>

                    <View style={[styles.shadowBtnOuter, styles.tokenActionBtnWrap]}>
                      <View style={styles.shadowBtnBackdrop} />
                      <Pressable
                        style={({ pressed }) => [
                          styles.tokenBtnDanger,
                          pressed && styles.btnPressed,
                        ]}
                        onPress={handleDeleteToken}
                      >
                        <Text style={[styles.tokenBtnText, styles.tokenBtnTextDanger]}>
                          HAPUS TOKEN
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              </>
            ) : (
              <>
                {/* Table Column Headers */}
                <View style={styles.tableColHeader}>
                  <Text style={[styles.colHeaderText, styles.colIndex]}>#</Text>
                  <Text style={[styles.colHeaderText, styles.colName]}>MENU / FITUR</Text>
                  {!isCompact && (
                    <Text style={[styles.colHeaderText, styles.colDesc]}>KETERANGAN</Text>
                  )}
                  <View style={styles.colAction}>
                    <Text style={styles.colHeaderText}>AKSI</Text>
                  </View>
                </View>

                {/* Table Rows */}
                {activeRows.map((row, idx) => {
                  const isLast = idx === activeRows.length - 1;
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
              </>
            )}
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
