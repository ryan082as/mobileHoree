import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Platform,
  Pressable,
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
  getDaftarUMKM,
  getUMKMMilikUser,
} from "@/services/umkmService";
import { useAuth } from "@/context/AuthContext";
import { EditTokoModal } from "@/components/EditTokoModal";
import { MenuPaginationBar } from "@/components/MenuPaginationBar";
import { usePaginatedMenus } from "@/hooks/use-paginated-menus";
import { UMKMKulinerData } from "@/types/umkm";
import { styles } from "@/styles/kelolaStyles";

type MenuSortTab = "default" | "termurah" | "termahal";

interface StoreManageCardProps {
  item: UMKMKulinerData;
  accountEmail: string;
  isCompact: boolean;
  menuRefreshNonce: number;
  onPressStore: () => void;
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
  onPressStore,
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
      {/* SECTION 1: PROFIL TOKO SAYA (Matches INSTRUKTUR Card in reference) */}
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
            <Pressable style={styles.storeIdentityLeft} onPress={onPressStore}>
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
            </Pressable>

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
                PROFIL & MENU TERBUKA • NILAI AUDIT DIKUNCI ADMIN
              </Text>
            </View>
            <Text style={styles.storeAccountMeta}>AKUN: {accountEmail}</Text>
          </View>
        </View>
      </View>

      {/* SECTION 2: DAFTAR MENU GERAI (Matches PAPAN PERINGKAT PEMBELAJAR Card in reference) */}
      <Text style={styles.sectionHeading}>DAFTAR MENU GERAI</Text>
      <Text style={styles.sectionSubheading}>
        Kelola daftar menu aktif, cari item secara instan, atau tambah/hapus menu milik gerai Anda.
      </Text>

      <View style={styles.cardOuter}>
        <View style={styles.cardShadowBackdrop} />
        <View style={styles.card}>
          {/* Header Row + 3-Segment Switcher */}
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
                onPress={() => setSortTab("default")}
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
                onPress={() => setSortTab("termurah")}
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
                onPress={() => setSortTab("termahal")}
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

          {/* Search & Pagination Bar (Brutalist Variant) */}
          <MenuPaginationBar
            variant="brutalist"
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            page={page}
            pageSize={pageSize}
            totalCount={totalCount}
            totalPages={totalPages}
            loading={loading}
            onPageChange={goToPage}
          />

          {/* Table Column Header Strip */}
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

          {/* Table Rows */}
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
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [dataList, setDataList] = useState<UMKMKulinerData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [editingStore, setEditingStore] = useState<UMKMKulinerData | null>(null);
  const [menuTargetStore, setMenuTargetStore] = useState<UMKMKulinerData | null>(null);
  const [menuNama, setMenuNama] = useState("");
  const [menuHarga, setMenuHarga] = useState("15000");
  const [menuDeskripsi, setMenuDeskripsi] = useState("");
  const [savingMenu, setSavingMenu] = useState(false);
  const [menuRefreshNonce, setMenuRefreshNonce] = useState(0);

  const accountEmail =
    user?.email || "kontainer@petarasa.id";

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setIsLoading(true);
      setErrorMessage(null);

      try {
        let list: UMKMKulinerData[] = [];
        if (user?.id) {
          list = await getUMKMMilikUser(user.id);
        }

        if (list.length === 0) {
          const allStores = await getDaftarUMKM();
          const targetStore =
            allStores.find((s) => s.id === "11111111-1111-4111-8111-111111111101") ||
            allStores[0];
          if (targetStore) {
            list = [targetStore];
          }
        }
        setDataList(list);
      } catch (err: any) {
        console.error(err);
        setErrorMessage(err?.message || "Gagal memuat toko yang terhubung ke akun Anda.");
      } finally {
        setIsLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const openAddMenuModal = (item: UMKMKulinerData) => {
    setMenuTargetStore(item);
    setMenuNama("");
    setMenuHarga("18000");
    setMenuDeskripsi("");
  };

  const handleSaveNewMenu = async () => {
    if (!menuTargetStore) return;
    if (!menuNama.trim()) {
      Alert.alert("Perhatian", "Mohon isi nama menu terlebih dahulu.");
      return;
    }

    setSavingMenu(true);
    try {
      const activeUserId = user?.id || "aff803e3-cac3-4682-a21d-46b4bfb293d9";
      await addMenuToUMKM(menuTargetStore.id, activeUserId, {
        nama: menuNama.trim(),
        deskripsi: menuDeskripsi.trim() || "Menu sajian khas dari gerai UMKM pilihan.",
        harga: parseInt(menuHarga.replace(/[^0-9]/g, ""), 10) || 15000,
        isFavorit: false,
      });
      setMenuTargetStore(null);
      setMenuRefreshNonce((v) => v + 1);
    } catch (err: any) {
      Alert.alert("Gagal Tambah Menu", err?.message || "Tidak dapat menyimpan menu.");
    } finally {
      setSavingMenu(false);
    }
  };

  const handleDeleteMenu = async (menuId: string, menuName: string) => {
    const confirmRun = async () => {
      try {
        await deleteMenuFromUMKM(menuId);
        setMenuRefreshNonce((v) => v + 1);
      } catch (err: any) {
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

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Sticky Top Neobrutalist Navbar */}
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
                <Text style={styles.navBrandText}>KELOLA TOKO & MENU</Text>
              </View>
            )}
          </View>

          {!isCompact && (
            <View style={styles.navAccountBadge}>
              <Text style={styles.navAccountText}>{accountEmail}</Text>
            </View>
          )}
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
                  onPress={() => loadData()}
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
                  Akun pengunjung hanya untuk menjelajah dan memberi ulasan. Jika Anda Pemilik UMKM,
                  hubungi Admin petaRasa untuk menghubungkan akun Anda dengan toko Anda di database.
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
              onPressStore={() => router.push(`/umkm/${item.id}`)}
              onPressEdit={() => setEditingStore(item)}
              onPressUlasan={() => router.push(`/umkm/${item.id}?tab=ulasan`)}
              onPressAddMenu={() => openAddMenuModal(item)}
              onDeleteMenu={handleDeleteMenu}
            />
          )}
        />
      )}

      {/* Add Menu Modal (Neobrutalist Style) */}
      <Modal
        visible={Boolean(menuTargetStore)}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuTargetStore(null)}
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
                    onPress={() => setMenuTargetStore(null)}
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

      <EditTokoModal
        store={editingStore}
        userId={user?.id || ""}
        onClose={() => setEditingStore(null)}
        onUpdated={(updated) =>
          setDataList((prev) => prev.map((s) => (s.id === updated.id ? updated : s)))
        }
      />
    </SafeAreaView>
  );
}
