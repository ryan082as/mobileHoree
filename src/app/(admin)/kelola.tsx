import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  addMenuToUMKM,
  deleteMenuFromUMKM,
  deleteUlasan,
  getUMKMMilikUser,
  getUlasanByGeraiId,
  replyToUlasan,
} from "@/services/umkmService";
import { useAuth } from "@/context/AuthContext";
import { EditTokoModal } from "@/components/EditTokoModal";
import { MenuPaginationBar } from "@/components/MenuPaginationBar";
import { usePaginatedMenus } from "@/hooks/use-paginated-menus";
import { UMKMKulinerData } from "@/types/umkm";
import { UlasanKuliner } from "@/types/ulasan";
import { styles } from "@/styles/kelolaStyles";
import {
  triggerErrorHaptic,
  triggerMediumHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
  triggerTapHaptic,
  triggerWarningHaptic,
} from "@/utils/haptics";

type MenuSortTab = "default" | "termurah" | "termahal";

interface StoreManageCardProps {
  item: UMKMKulinerData;
  accountEmail: string;
  isCompact: boolean;
  menuRefreshNonce: number;
  onPressEdit: () => void;
  onPressUlasan: () => void;
  onPressAddMenu: () => void;
  onDeleteMenu: (menuId: string, menuName: string) => void;
}

function StoreManageCard({
  item,
  accountEmail,
  isCompact,
  menuRefreshNonce,
  onPressEdit,
  onPressUlasan,
  onPressAddMenu,
  onDeleteMenu,
}: StoreManageCardProps) {
  const [sortTab, setSortTab] = useState<MenuSortTab>("default");

  const {
    items: menuItems,
    totalCount,
    totalPages,
    page,
    pageSize,
    searchQuery,
    loading,
    setSearchQuery,
    goToPage,
    refresh,
  } = usePaginatedMenus(item.id, 20);

  useEffect(() => {
    if (menuRefreshNonce > 0) {
      refresh(false);
    }
  }, [menuRefreshNonce, refresh]);

  const displayedMenus = useMemo(() => {
    if (sortTab === "termurah") {
      return [...menuItems].sort((a, b) => a.harga - b.harga);
    }
    if (sortTab === "termahal") {
      return [...menuItems].sort((a, b) => b.harga - a.harga);
    }
    return menuItems;
  }, [menuItems, sortTab]);

  return (
    <View>
      <Text style={styles.sectionHeading}>PROFIL TOKO SAYA</Text>

      <View style={styles.cardOuter}>
        <View style={styles.cardShadowBackdrop} />
        <View style={styles.card}>
          <View
            style={[
              styles.storeCardBody,
              isCompact && styles.storeCardBodyCompact,
            ]}
          >
            <View style={styles.storeIdentityLeft}>
              <View style={styles.storeAvatarCircle}>
                {item.fotoLocal || item.fotoUrl ? (
                  <Image
                    source={item.fotoLocal ? item.fotoLocal : { uri: item.fotoUrl }}
                    style={styles.storeAvatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons name="storefront" size={28} color="#111111" />
                )}
              </View>

              <View style={styles.storeInfoCol}>
                <View style={styles.storeNameRow}>
                  <Text style={styles.storeName}>{item.namaUsaha}</Text>
                  <View style={styles.scoreBadge}>
                    <Text style={styles.scoreBadgeText}>
                      SKOR {item.skorTotal} • {item.statusKelayakan}
                    </Text>
                  </View>
                </View>

                <Text style={styles.storeMetaLine}>
                  {item.kategori} • PEMILIK: {item.namaPemilik}
                </Text>

                <Text style={styles.storeAddressText}>{item.lokasiKota}</Text>
              </View>
            </View>

            <View style={styles.storeActionsRow}>
              <View style={styles.shadowBtnOuter}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [
                    styles.outlineBtn,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={onPressEdit}
                >
                  <Ionicons name="pencil" size={14} color="#111111" />
                  <Text style={styles.btnText}>EDIT</Text>
                </Pressable>
              </View>

              <View style={styles.shadowBtnOuter}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [
                    styles.outlineBtn,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={onPressUlasan}
                >
                  <Ionicons name="chatbubble-ellipses-outline" size={14} color="#111111" />
                  <Text style={styles.btnText}>ULASAN</Text>
                </Pressable>
              </View>

              <View style={styles.shadowBtnOuter}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={onPressAddMenu}
                >
                  <Ionicons name="add" size={16} color="#111111" />
                  <Text style={styles.btnText}>MENU</Text>
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.storeLockFooter}>
            <View style={styles.storeLockLeft}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#111111" />
              <Text style={styles.storeLockText}>
                PROFIL, FOTO & MENU TERBUKA • NILAI AUDIT DIKUNCI ADMIN
              </Text>
            </View>
            <Text style={styles.storeAccountMeta}>AKUN: {accountEmail}</Text>
          </View>
        </View>
      </View>

      <Text style={styles.sectionHeading}>DAFTAR MENU GERAI</Text>
      <Text style={styles.sectionSubheading}>
        Kelola daftar menu aktif, cari item secara instan, atau tambah/hapus menu milik gerai Anda.
      </Text>

      <View style={styles.cardOuter}>
        <View style={styles.cardShadowBackdrop} />
        <View style={styles.card}>
          <View style={styles.tableCardHeader}>
            <View>
              <Text style={styles.tableCardTitle}>
                KATALOG MENU ({totalCount.toLocaleString("id-ID")})
              </Text>
              <Text style={styles.tableCardMeta}>
                {item.namaUsaha} • Halaman {page + 1} dari {Math.max(1, totalPages)}
              </Text>
            </View>

            <View style={styles.segmentGroup}>
              <Pressable
                style={[
                  styles.segmentBtn,
                  styles.segmentBtnDivider,
                  sortTab === "default" && styles.segmentBtnActive,
                ]}
                onPress={() => {
                  triggerSelectionHaptic();
                  setSortTab("default");
                }}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    sortTab === "default" && styles.segmentBtnTextActive,
                  ]}
                >
                  SEMUA
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.segmentBtn,
                  styles.segmentBtnDivider,
                  sortTab === "termurah" && styles.segmentBtnActive,
                ]}
                onPress={() => {
                  triggerSelectionHaptic();
                  setSortTab("termurah");
                }}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    sortTab === "termurah" && styles.segmentBtnTextActive,
                  ]}
                >
                  TERMURAH
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.segmentBtn,
                  sortTab === "termahal" && styles.segmentBtnActive,
                ]}
                onPress={() => {
                  triggerSelectionHaptic();
                  setSortTab("termahal");
                }}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    sortTab === "termahal" && styles.segmentBtnTextActive,
                  ]}
                >
                  TERMAHAL
                </Text>
              </Pressable>
            </View>
          </View>

          <MenuPaginationBar
            variant="brutalist"
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            totalPages={totalPages}
            loading={loading}
            onPageChange={(nextPage) => {
              triggerSelectionHaptic();
              goToPage(nextPage);
            }}
          />

          <View style={styles.tableColHeader}>
            <Text style={[styles.colHeaderText, styles.colIndex]}>#</Text>
            <Text style={[styles.colHeaderText, styles.colName]}>NAMA MENU</Text>
            {!isCompact && (
              <Text style={[styles.colHeaderText, styles.colPrice]}>HARGA</Text>
            )}
            <View style={styles.colAction}>
              <Text style={styles.colHeaderText}>AKSI</Text>
            </View>
          </View>

          {displayedMenus.length === 0 ? (
            <View style={styles.emptyMenuBox}>
              <Text style={styles.emptyMenuText}>
                {loading
                  ? "MEMUAT MENU..."
                  : searchQuery
                    ? "TIDAK ADA MENU YANG COCOK DENGAN KATA KUNCI."
                    : "BELUM ADA MENU. TEKAN TOMBOL + MENU UNTUK MENAMBAH."}
              </Text>
            </View>
          ) : (
            displayedMenus.map((menu, idx) => {
              const rowNumber = page * pageSize + idx + 1;
              const isLast = idx === displayedMenus.length - 1;
              return (
                <View
                  key={menu.id}
                  style={[styles.tableRow, isLast && styles.tableRowLast]}
                >
                  <View style={styles.colIndex}>
                    <View style={styles.rankSquare}>
                      <Text style={styles.rankSquareText}>{rowNumber}</Text>
                    </View>
                  </View>

                  <View style={styles.colName}>
                    <Text style={styles.menuNameText} numberOfLines={1}>
                      {menu.nama}
                    </Text>
                    {isCompact ? (
                      <Text style={styles.menuDescText}>
                        Rp {menu.harga.toLocaleString("id-ID")}
                      </Text>
                    ) : menu.deskripsi ? (
                      <Text style={styles.menuDescText} numberOfLines={1}>
                        {menu.deskripsi}
                      </Text>
                    ) : null}
                  </View>

                  {!isCompact && (
                    <View style={styles.colPrice}>
                      <Text style={styles.menuPriceText}>
                        Rp {menu.harga.toLocaleString("id-ID")}
                      </Text>
                    </View>
                  )}

                  <View style={styles.colAction}>
                    <Pressable
                      style={styles.deleteBtn}
                      onPress={() => onDeleteMenu(menu.id, menu.nama)}
                    >
                      <Ionicons name="trash-outline" size={13} color="#991B1B" />
                      <Text style={styles.deleteBtnText}>HAPUS</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>
      </View>
    </View>
  );
}

export default function KelolaUMKMAdminScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [dataList, setDataList] = useState<UMKMKulinerData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState<boolean>(false);

  const [editingStore, setEditingStore] = useState<UMKMKulinerData | null>(null);
  const [menuTargetStore, setMenuTargetStore] = useState<UMKMKulinerData | null>(null);
  const [menuNama, setMenuNama] = useState("");
  const [menuHarga, setMenuHarga] = useState("15000");
  const [menuDeskripsi, setMenuDeskripsi] = useState("");
  const [savingMenu, setSavingMenu] = useState(false);
  const [menuRefreshNonce, setMenuRefreshNonce] = useState(0);

  const [reviewTargetStore, setReviewTargetStore] = useState<UMKMKulinerData | null>(null);
  const [ulasanList, setUlasanList] = useState<UlasanKuliner[]>([]);
  const [loadingUlasan, setLoadingUlasan] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submittingReply, setSubmittingReply] = useState(false);

  const accountEmail = user?.email || "-";

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setIsLoading(true);
      setErrorMessage(null);

      try {
        const list = user?.id ? await getUMKMMilikUser(user.id) : [];
        setDataList(list);
      } catch (err: any) {
        console.error(err);
        triggerErrorHaptic();
        setErrorMessage(err?.message || "Gagal memuat toko yang terhubung ke akun Anda.");
      } finally {
        setIsLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id]
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const performSignOut = async () => {
    setLoggingOut(true);
    triggerMediumHaptic();
    try {
      await signOut();
      triggerSuccessHaptic();
      router.replace("/(auth)/login" as any);
    } catch (err: any) {
      triggerErrorHaptic();
      Alert.alert("Gagal Keluar", err?.message || "Terjadi kesalahan saat logout.");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogout = () => {
    triggerWarningHaptic();
    if (Platform.OS === "web") {
      const confirmed =
        typeof window !== "undefined"
          ? window.confirm("Apakah Anda yakin ingin keluar dari akun Pemilik UMKM?")
          : true;
      if (confirmed) {
        performSignOut();
      }
      return;
    }

    Alert.alert("Konfirmasi Keluar", "Apakah Anda yakin ingin keluar dari akun Pemilik UMKM?", [
      { text: "Batal", style: "cancel" },
      { text: "Keluar", style: "destructive", onPress: performSignOut },
    ]);
  };

  const openAddMenuModal = (item: UMKMKulinerData) => {
    triggerTapHaptic();
    setMenuTargetStore(item);
    setMenuNama("");
    setMenuHarga("18000");
    setMenuDeskripsi("");
  };

  const handleSaveNewMenu = async () => {
    if (!menuTargetStore || !user?.id) return;
    if (!menuNama.trim()) {
      triggerErrorHaptic();
      Alert.alert("Perhatian", "Mohon isi nama menu terlebih dahulu.");
      return;
    }

    setSavingMenu(true);
    triggerMediumHaptic();
    try {
      await addMenuToUMKM(menuTargetStore.id, user.id, {
        nama: menuNama.trim(),
        deskripsi: menuDeskripsi.trim() || "Menu sajian khas dari gerai UMKM pilihan.",
        harga: parseInt(menuHarga.replace(/[^0-9]/g, ""), 10) || 15000,
        isFavorit: false,
      });
      triggerSuccessHaptic();
      setMenuTargetStore(null);
      setMenuRefreshNonce((v) => v + 1);
    } catch (err: any) {
      triggerErrorHaptic();
      Alert.alert("Gagal Tambah Menu", err?.message || "Tidak dapat menyimpan menu.");
    } finally {
      setSavingMenu(false);
    }
  };

  const handleDeleteMenu = async (menuId: string, menuName: string) => {
    triggerWarningHaptic();
    const confirmRun = async () => {
      try {
        await deleteMenuFromUMKM(menuId);
        triggerSuccessHaptic();
        setMenuRefreshNonce((v) => v + 1);
      } catch (err: any) {
        triggerErrorHaptic();
        Alert.alert("Gagal Menghapus Menu", err?.message || "Tidak memiliki izin menghapus menu.");
      }
    };

    if (Platform.OS === "web") {
      if (typeof window === "undefined" || window.confirm(`Hapus menu "${menuName}"?`)) {
        confirmRun();
      }
      return;
    }

    Alert.alert("Hapus Menu", `Yakin ingin menghapus menu "${menuName}"?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: confirmRun },
    ]);
  };

  const openReviewModal = async (store: UMKMKulinerData) => {
    triggerTapHaptic();
    setReviewTargetStore(store);
    setReplyingToId(null);
    setReplyText("");
    setLoadingUlasan(true);
    try {
      const reviews = await getUlasanByGeraiId(store.id);
      setUlasanList(reviews);
    } catch (err: any) {
      triggerErrorHaptic();
      Alert.alert("Gagal Memuat Ulasan", err?.message || "Tidak dapat mengambil ulasan.");
      setUlasanList([]);
    } finally {
      setLoadingUlasan(false);
    }
  };

  const handleSendReply = async (reviewId: string) => {
    if (!reviewTargetStore || !user || !replyText.trim()) {
      triggerErrorHaptic();
      return;
    }
    setSubmittingReply(true);
    triggerMediumHaptic();
    try {
      const updated = await replyToUlasan({
        reviewId,
        pengirimEmail: user.email || "owner@petarasa.id",
        pengirimNama: reviewTargetStore.namaUsaha,
        teksPesan: replyText.trim(),
      });
      triggerSuccessHaptic();
      setUlasanList((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      setReplyingToId(null);
      setReplyText("");
    } catch (err: any) {
      triggerErrorHaptic();
      Alert.alert("Gagal Membalas", err?.message || "Tidak dapat mengirim balasan.");
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteReview = async (reviewId: string, reviewerName: string) => {
    triggerWarningHaptic();
    const runDelete = async () => {
      const prev = ulasanList;
      setUlasanList((curr) => curr.filter((r) => r.id !== reviewId));
      try {
        await deleteUlasan(reviewId);
        triggerSuccessHaptic();
      } catch (err: any) {
        setUlasanList(prev);
        triggerErrorHaptic();
        Alert.alert("Gagal Menghapus", err?.message || "Tidak dapat menghapus ulasan.");
      }
    };

    if (Platform.OS === "web") {
      if (typeof window === "undefined" || window.confirm(`Hapus ulasan dari "${reviewerName}"?`)) {
        runDelete();
      }
      return;
    }

    Alert.alert("Hapus Ulasan", `Hapus ulasan dari "${reviewerName}"?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: runDelete },
    ]);
  };

  const handleStoreUpdated = (updated: UMKMKulinerData) => {
    setDataList((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.navbar}>
        <View style={styles.navbarInner}>
          <View style={styles.navLeft}>
            <View style={styles.navBrandRow}>
              <Image
                source={require("@/assets/images/petarasa-logo.png")}
                style={styles.navLogo}
                resizeMode="contain"
              />
              <Text style={styles.navBrandText}>KELOLA TOKO & MENU</Text>
            </View>
          </View>

          <View style={styles.navRight}>
            {!isCompact && (
              <View style={styles.navAccountBadge}>
                <Text style={styles.navAccountText}>{accountEmail}</Text>
              </View>
            )}

            <View style={styles.shadowBtnOuter}>
              <View style={styles.shadowBtnBackdrop} />
              <Pressable
                style={({ pressed }) => [
                  styles.navLogoutBtn,
                  pressed && !loggingOut && styles.btnPressed,
                  loggingOut && { opacity: 0.65 },
                ]}
                onPress={handleLogout}
                disabled={loggingOut}
              >
                {loggingOut ? (
                  <ActivityIndicator size="small" color="#991B1B" />
                ) : (
                  <Ionicons name="log-out-outline" size={14} color="#991B1B" />
                )}
                <Text style={styles.navLogoutText}>
                  {loggingOut ? "KELUAR..." : "KELUAR"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {isLoading ? (
        <View style={styles.listContent}>
          <View style={styles.cardOuter}>
            <View style={styles.cardShadowBackdrop} />
            <View style={[styles.card, styles.stateCardBox]}>
              <ActivityIndicator size="large" color="#52B79B" />
              <Text style={styles.stateTitle}>MEMUAT TOKO TERHUBUNG...</Text>
              <Text style={styles.stateSubtitle}>
                Mengambil data profil gerai dan katalog menu dari database Supabase.
              </Text>
            </View>
          </View>
        </View>
      ) : errorMessage ? (
        <View style={styles.listContent}>
          <View style={styles.cardOuter}>
            <View style={styles.cardShadowBackdrop} />
            <View style={[styles.card, styles.stateCardBox]}>
              <Ionicons name="cloud-offline-outline" size={44} color="#DC2626" />
              <Text style={styles.stateTitle}>GANGGUAN KONEKSI SUPABASE</Text>
              <Text style={styles.stateSubtitle}>{errorMessage}</Text>
              <View style={[styles.shadowBtnOuter, { marginTop: 18 }]}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    { paddingHorizontal: 20 },
                    pressed && styles.btnPressed,
                  ]}
                  onPress={() => {
                    triggerTapHaptic();
                    loadData();
                  }}
                >
                  <Text style={styles.btnText}>COBA LAGI</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <FlatList
          data={dataList}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={refreshing}
          onRefresh={() => {
            triggerTapHaptic();
            loadData(true);
            setMenuRefreshNonce((v) => v + 1);
          }}
          ListEmptyComponent={
            <View style={styles.cardOuter}>
              <View style={styles.cardShadowBackdrop} />
              <View style={[styles.card, styles.stateCardBox]}>
                <Ionicons name="storefront-outline" size={42} color="#74787C" />
                <Text style={styles.stateTitle}>BELUM ADA TOKO TERHUBUNG</Text>
                <Text style={styles.stateSubtitle}>
                  Akun Anda belum terhubung dengan gerai UMKM mana pun di database. Hubungi Admin
                  petaRasa untuk menautkan akun ini ke toko Anda.
                </Text>
                <View style={styles.uidBox}>
                  <Text style={styles.uidText}>UID: {user?.id || "-"}</Text>
                </View>
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <StoreManageCard
              item={item}
              accountEmail={accountEmail}
              isCompact={isCompact}
              menuRefreshNonce={menuRefreshNonce}
              onPressEdit={() => {
                triggerTapHaptic();
                setEditingStore(item);
              }}
              onPressUlasan={() => openReviewModal(item)}
              onPressAddMenu={() => openAddMenuModal(item)}
              onDeleteMenu={handleDeleteMenu}
            />
          )}
        />
      )}

      {/* Add Menu Modal */}
      <Modal
        visible={Boolean(menuTargetStore)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          triggerTapHaptic();
          setMenuTargetStore(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalOuter}>
            <View style={styles.modalShadow} />
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>TAMBAH MENU BARU</Text>
              <Text style={styles.modalSubtitle}>
                TOKO: {menuTargetStore?.namaUsaha}
              </Text>

              <Text style={styles.modalLabel}>NAMA MENU</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Contoh: Es Kopi Susu Gula Aren"
                placeholderTextColor="#74787C"
                value={menuNama}
                onChangeText={setMenuNama}
              />

              <Text style={styles.modalLabel}>HARGA (RP)</Text>
              <TextInput
                style={styles.modalInput}
                keyboardType="numeric"
                value={menuHarga}
                onChangeText={setMenuHarga}
              />

              <Text style={styles.modalLabel}>DESKRIPSI MENU</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Deskripsi singkat bahan/rasa menu..."
                placeholderTextColor="#74787C"
                value={menuDeskripsi}
                onChangeText={setMenuDeskripsi}
              />

              <View style={styles.modalActionsRow}>
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={({ pressed }) => [styles.outlineBtn, pressed && styles.btnPressed]}
                    onPress={() => {
                      triggerTapHaptic();
                      setMenuTargetStore(null);
                    }}
                  >
                    <Text style={styles.btnText}>BATAL</Text>
                  </Pressable>
                </View>

                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={({ pressed }) => [
                      styles.primaryBtn,
                      { paddingHorizontal: 18 },
                      pressed && !savingMenu && styles.btnPressed,
                      savingMenu && { opacity: 0.65 },
                    ]}
                    onPress={handleSaveNewMenu}
                    disabled={savingMenu}
                  >
                    {savingMenu ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Text style={styles.btnText}>SIMPAN MENU</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* Kelola Ulasan Modal (In-page for Store Owner) */}
      <Modal
        visible={Boolean(reviewTargetStore)}
        transparent
        animationType="fade"
        onRequestClose={() => {
          triggerTapHaptic();
          setReviewTargetStore(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalOuter, { maxWidth: 560 }]}>
            <View style={styles.modalShadow} />
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>ULASAN PELANGGAN</Text>
              <Text style={styles.modalSubtitle}>
                TOKO: {reviewTargetStore?.namaUsaha}
              </Text>

              {loadingUlasan ? (
                <View style={{ paddingVertical: 28, alignItems: "center" }}>
                  <ActivityIndicator size="small" color="#52B79B" />
                </View>
              ) : ulasanList.length === 0 ? (
                <View style={styles.emptyMenuBox}>
                  <Text style={styles.emptyMenuText}>BELUM ADA ULASAN MASUK.</Text>
                </View>
              ) : (
                <ScrollView
                  style={styles.reviewListScroll}
                  showsVerticalScrollIndicator={false}
                >
                  {ulasanList.map((rev) => {
                    const isReplyingHere = replyingToId === rev.id;
                    return (
                      <View key={rev.id} style={styles.reviewCard}>
                        <View style={styles.reviewCardHeader}>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.reviewAuthor}>{rev.namaPengulas}</Text>
                            <Text style={styles.reviewMeta}>
                              ★ {rev.ratingBintang}/5 • {rev.tanggalUlasan}
                            </Text>
                          </View>

                          <Pressable
                            style={styles.deleteBtn}
                            onPress={() => handleDeleteReview(rev.id, rev.namaPengulas)}
                          >
                            <Ionicons name="trash-outline" size={12} color="#991B1B" />
                            <Text style={styles.deleteBtnText}>HAPUS</Text>
                          </Pressable>
                        </View>

                        <Text style={styles.reviewBody}>{rev.isiUlasan}</Text>

                        {rev.threadBalasan && rev.threadBalasan.length > 0 && (
                          <View style={styles.replyListBox}>
                            {rev.threadBalasan.map((rep) => (
                              <View key={rep.id} style={styles.replyItem}>
                                <Text style={styles.replyAuthor}>{rep.pengirimNama}</Text>
                                <Text style={styles.replyBody}>{rep.teksPesan}</Text>
                              </View>
                            ))}
                          </View>
                        )}

                        {isReplyingHere ? (
                          <View style={{ marginTop: 10 }}>
                            <TextInput
                              style={[styles.modalInput, { marginBottom: 8 }]}
                              placeholder="Tulis balasan resmi gerai..."
                              placeholderTextColor="#74787C"
                              value={replyText}
                              onChangeText={setReplyText}
                            />
                            <View style={styles.reviewActionsRow}>
                              <Pressable
                                style={styles.outlineBtn}
                                onPress={() => {
                                  triggerTapHaptic();
                                  setReplyingToId(null);
                                  setReplyText("");
                                }}
                              >
                                <Text style={styles.btnText}>BATAL</Text>
                              </Pressable>
                              <Pressable
                                style={[
                                  styles.primaryBtn,
                                  submittingReply && { opacity: 0.65 },
                                ]}
                                onPress={() => handleSendReply(rev.id)}
                                disabled={submittingReply}
                              >
                                {submittingReply ? (
                                  <ActivityIndicator size="small" color="#111111" />
                                ) : (
                                  <Text style={styles.btnText}>KIRIM BALASAN</Text>
                                )}
                              </Pressable>
                            </View>
                          </View>
                        ) : (
                          <View style={styles.reviewActionsRow}>
                            <Pressable
                              style={styles.outlineBtn}
                              onPress={() => {
                                triggerTapHaptic();
                                setReplyingToId(rev.id);
                                setReplyText("");
                              }}
                            >
                              <Ionicons
                                name="chatbubble-ellipses-outline"
                                size={13}
                                color="#111111"
                              />
                              <Text style={styles.btnText}>BALAS ULASAN</Text>
                            </Pressable>
                          </View>
                        )}
                      </View>
                    );
                  })}
                </ScrollView>
              )}

              <View style={styles.modalActionsRow}>
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={({ pressed }) => [styles.outlineBtn, pressed && styles.btnPressed]}
                    onPress={() => {
                      triggerTapHaptic();
                      setReviewTargetStore(null);
                    }}
                  >
                    <Text style={styles.btnText}>TUTUP</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      <EditTokoModal
        store={editingStore}
        userId={user?.id || ""}
        onClose={() => setEditingStore(null)}
        onUpdated={handleStoreUpdated}
      />
    </SafeAreaView>
  );
}
