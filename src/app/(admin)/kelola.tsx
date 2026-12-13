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
  getFollowerCountByGerai,
  getUMKMMilikUser,
  getUlasanByGeraiId,
  replyToUlasan,
  updateMenuInUMKM,
  updateUMKMOpenStatus,
} from "@/services/umkmService";
import {
  notifyFollowersNewMenu,
  notifyFollowersStoreStatusChanged,
} from "@/services/notificationService";
import { useAuth } from "@/context/AuthContext";
import { EditTokoModal } from "@/components/EditTokoModal";
import { MenuPaginationBar } from "@/components/MenuPaginationBar";
import { usePaginatedMenus } from "@/hooks/use-paginated-menus";
import { MenuPopulerItem, UMKMKulinerData } from "@/types/umkm";
import { UlasanKuliner } from "@/types/ulasan";
import { styles } from "@/styles/kelolaStyles";

type MenuSortTab = "default" | "termurah" | "termahal";

interface StoreManageCardProps {
  item: UMKMKulinerData;
  accountEmail: string;
  isCompact: boolean;
  menuRefreshNonce: number;
  followerCount: number;
  togglingStatus: boolean;
  onToggleOpenStatus: () => void;
  onPressEdit: () => void;
  onPressUlasan: () => void;
  onPressAddMenu: () => void;
  onEditMenu: (menu: MenuPopulerItem) => void;
  onDeleteMenu: (menuId: string, menuName: string) => void;
}

function StoreManageCard({
  item,
  accountEmail,
  isCompact,
  menuRefreshNonce,
  followerCount,
  togglingStatus,
  onToggleOpenStatus,
  onPressEdit,
  onPressUlasan,
  onPressAddMenu,
  onEditMenu,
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
      <View style={styles.cardOuter}>
        <View style={styles.cardShadowBackdrop} />
        <View style={styles.card}>
          <View
            style={[
              styles.storeCardBody,
              isCompact && styles.storeCardBodyCompact,
            ]}
          >
            <Pressable
              style={[
                styles.storeIdentityLeft,
                isCompact && styles.storeIdentityLeftCompact,
              ]}
              onPress={onPressEdit}
            >
              <View
                style={[
                  styles.storeAvatarCircle,
                  isCompact && styles.storeAvatarCircleCompact,
                ]}
              >
                {item.fotoLocal || item.fotoUrl ? (
                  <Image
                    source={item.fotoLocal ? item.fotoLocal : { uri: item.fotoUrl }}
                    style={styles.storeAvatarImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Ionicons
                    name="storefront"
                    size={isCompact ? 22 : 28}
                    color="#111111"
                  />
                )}
              </View>

              <View style={styles.storeInfoCol}>
                <View style={styles.storeNameRow}>
                  <Text style={styles.storeName}>{item.namaUsaha}</Text>
                </View>

                <Text style={styles.storeMetaLine}>
                  {item.kategori} • PEMILIK: {item.namaPemilik}
                </Text>

                <Text style={styles.storeAddressText}>{item.lokasiKota}</Text>
                <Text style={[styles.storeMetaLine, { marginTop: 4 }]}>
                  EMAIL: {accountEmail}
                </Text>

                <View style={styles.openStatusRow}>
                  <View style={item.isBuka ? styles.openBadge : styles.closedBadge}>
                    <Ionicons
                      name={item.isBuka ? "checkmark-circle" : "close-circle"}
                      size={12}
                      color={item.isBuka ? "#166534" : "#991B1B"}
                    />
                    <Text style={item.isBuka ? styles.openBadgeText : styles.closedBadgeText}>
                      {item.isBuka ? "GERAI BUKA" : "GERAI TUTUP"} • {item.jamBuka} - {item.jamTutup}
                    </Text>
                  </View>

                  <View style={styles.followerBadge}>
                    <Ionicons name="people-outline" size={12} color="#111111" />
                    <Text style={styles.followerBadgeText}>{followerCount} PENGIKUT</Text>
                  </View>
                </View>
              </View>
            </Pressable>

            <View
              style={[
                styles.storeActionsRow,
                isCompact && styles.storeActionsRowCompact,
              ]}
            >
              <View
                style={[
                  styles.shadowBtnOuter,
                  isCompact && styles.shadowBtnOuterCompact,
                  isCompact && styles.actionBtnGridItem,
                ]}
              >
                <View
                  style={[
                    styles.shadowBtnBackdrop,
                    isCompact && styles.shadowBtnBackdropCompact,
                  ]}
                />
                <Pressable
                  style={({ pressed }) => [
                    item.isBuka ? styles.closeToggleBtn : styles.openToggleBtn,
                    isCompact && styles.storeActionBtnCompact,
                    pressed && !togglingStatus && styles.btnPressed,
                    togglingStatus && { opacity: 0.65 },
                  ]}
                  onPress={onToggleOpenStatus}
                  disabled={togglingStatus}
                >
                  {togglingStatus ? (
                    <ActivityIndicator size="small" color="#111111" />
                  ) : (
                    <Ionicons
                      name={item.isBuka ? "power-outline" : "storefront-outline"}
                      size={isCompact ? 12 : 14}
                      color={item.isBuka ? "#991B1B" : "#166534"}
                    />
                  )}
                  <Text
                    style={[
                      styles.btnText,
                      isCompact && styles.btnTextCompact,
                      { color: item.isBuka ? "#991B1B" : "#166534" },
                    ]}
                    numberOfLines={1}
                  >
                    {item.isBuka ? "TUTUP" : "BUKA"}
                  </Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.shadowBtnOuter,
                  isCompact && styles.shadowBtnOuterCompact,
                  isCompact && styles.actionBtnGridItem,
                ]}
              >
                <View
                  style={[
                    styles.shadowBtnBackdrop,
                    isCompact && styles.shadowBtnBackdropCompact,
                  ]}
                />
                <Pressable
                  style={({ pressed }) => [
                    styles.outlineBtn,
                    isCompact && styles.storeActionBtnCompact,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={onPressEdit}
                >
                  <Ionicons name="pencil" size={isCompact ? 12 : 14} color="#111111" />
                  <Text style={[styles.btnText, isCompact && styles.btnTextCompact]}>
                    EDIT
                  </Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.shadowBtnOuter,
                  isCompact && styles.shadowBtnOuterCompact,
                  isCompact && styles.actionBtnGridItem,
                ]}
              >
                <View
                  style={[
                    styles.shadowBtnBackdrop,
                    isCompact && styles.shadowBtnBackdropCompact,
                  ]}
                />
                <Pressable
                  style={({ pressed }) => [
                    styles.outlineBtn,
                    isCompact && styles.storeActionBtnCompact,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={onPressUlasan}
                >
                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={isCompact ? 12 : 14}
                    color="#111111"
                  />
                  <Text style={[styles.btnText, isCompact && styles.btnTextCompact]}>
                    ULASAN
                  </Text>
                </Pressable>
              </View>

              <View
                style={[
                  styles.shadowBtnOuter,
                  isCompact && styles.shadowBtnOuterCompact,
                  isCompact && styles.actionBtnGridItem,
                ]}
              >
                <View
                  style={[
                    styles.shadowBtnBackdrop,
                    isCompact && styles.shadowBtnBackdropCompact,
                  ]}
                />
                <Pressable
                  style={({ pressed }) => [
                    styles.primaryBtn,
                    isCompact && styles.storeActionBtnCompact,
                    pressed && styles.btnPressed,
                  ]}
                  onPress={onPressAddMenu}
                >
                  <Ionicons name="add" size={isCompact ? 13 : 16} color="#111111" />
                  <Text style={[styles.btnText, isCompact && styles.btnTextCompact]}>
                    MENU
                  </Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </View>

      <Text style={[styles.sectionHeading, { marginBottom: 14 }]}>DAFTAR MENU</Text>

      <View style={styles.cardOuter}>
        <View style={styles.cardShadowBackdrop} />
        <View style={styles.card}>
          <View
            style={[
              styles.tableCardHeader,
              isCompact && styles.tableCardHeaderCompact,
            ]}
          >
            <View>
              <Text
                style={[
                  styles.tableCardTitle,
                  isCompact && styles.tableCardTitleCompact,
                ]}
              >
                MENU
              </Text>
            </View>

            <View
              style={[
                styles.segmentGroup,
                isCompact && styles.segmentGroupCompact,
              ]}
            >
              <Pressable
                style={[
                  styles.segmentBtn,
                  isCompact && styles.segmentBtnCompact,
                  styles.segmentBtnDivider,
                  isCompact && styles.segmentBtnDividerCompact,
                  sortTab === "default" && styles.segmentBtnActive,
                ]}
                onPress={() => {
                  setSortTab("default");
                }}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    isCompact && styles.segmentBtnTextCompact,
                    sortTab === "default" && styles.segmentBtnTextActive,
                  ]}
                >
                  SEMUA
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.segmentBtn,
                  isCompact && styles.segmentBtnCompact,
                  styles.segmentBtnDivider,
                  isCompact && styles.segmentBtnDividerCompact,
                  sortTab === "termurah" && styles.segmentBtnActive,
                ]}
                onPress={() => {
                  setSortTab("termurah");
                }}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    isCompact && styles.segmentBtnTextCompact,
                    sortTab === "termurah" && styles.segmentBtnTextActive,
                  ]}
                >
                  TERMURAH
                </Text>
              </Pressable>

              <Pressable
                style={[
                  styles.segmentBtn,
                  isCompact && styles.segmentBtnCompact,
                  sortTab === "termahal" && styles.segmentBtnActive,
                ]}
                onPress={() => {
                  setSortTab("termahal");
                }}
              >
                <Text
                  style={[
                    styles.segmentBtnText,
                    isCompact && styles.segmentBtnTextCompact,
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
              goToPage(nextPage);
            }}
          />

          <View style={styles.tableColHeader}>
            <Text style={[styles.colHeaderText, styles.colName]}>NAMA MENU</Text>
            {!isCompact && (
              <Text style={[styles.colHeaderText, styles.colPrice]}>HARGA</Text>
            )}
            <View style={[styles.colAction, isCompact && styles.colActionCompact]}>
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
              const isLast = idx === displayedMenus.length - 1;
              return (
                <View
                  key={menu.id}
                  style={[styles.tableRow, isLast && styles.tableRowLast]}
                >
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

                  <View style={[styles.colAction, isCompact && styles.colActionCompact]}>
                    {menu.isVirtual ? (
                      <View style={styles.followerBadge}>
                        <Text style={styles.followerBadgeText}>KATALOG</Text>
                      </View>
                    ) : (
                      <View style={[styles.actionBtnRow, isCompact && styles.actionBtnRowCompact]}>
                        <Pressable
                          style={[styles.editBtn, isCompact && styles.actionBtnCompact]}
                          onPress={() => onEditMenu(menu)}
                        >
                          <Ionicons name="create-outline" size={isCompact ? 11 : 13} color="#111111" />
                          <Text
                            style={[
                              styles.editBtnText,
                              isCompact && styles.actionBtnTextCompact,
                            ]}
                          >
                            EDIT
                          </Text>
                        </Pressable>
                        <Pressable
                          style={[styles.deleteBtn, isCompact && styles.actionBtnCompact]}
                          onPress={() => onDeleteMenu(menu.id, menu.nama)}
                        >
                          <Ionicons name="trash-outline" size={isCompact ? 11 : 13} color="#991B1B" />
                          <Text
                            style={[
                              styles.deleteBtnText,
                              isCompact && styles.actionBtnTextCompact,
                            ]}
                          >
                            HAPUS
                          </Text>
                        </Pressable>
                      </View>
                    )}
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
  const { width, height } = useWindowDimensions();
  const isCompact = width < 640;
  const reviewScrollMaxHeight = Math.max(360, Math.round(height * 0.68));

  const [dataList, setDataList] = useState<UMKMKulinerData[]>([]);
  const [followerCounts, setFollowerCounts] = useState<Record<string, number>>({});
  const [togglingStoreId, setTogglingStoreId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [editingStore, setEditingStore] = useState<UMKMKulinerData | null>(null);
  const [menuTargetStore, setMenuTargetStore] = useState<UMKMKulinerData | null>(null);
  const [editingMenu, setEditingMenu] = useState<MenuPopulerItem | null>(null);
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
  const [reviewModalNotice, setReviewModalNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const accountEmail = user?.email || "-";

  const showToast = useCallback((text: string) => {
    setToastMessage(text);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setIsLoading(true);
      setErrorMessage(null);

      try {
        const list = user?.id ? await getUMKMMilikUser(user.id) : [];
        setDataList(list);

        const countEntries = await Promise.all(
          list.map(async (store) => [store.id, await getFollowerCountByGerai(store.id)] as const)
        );
        setFollowerCounts(Object.fromEntries(countEntries));
      } catch (err: any) {
        console.error(err);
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

  const handleToggleOpenStatus = async (store: UMKMKulinerData) => {
    if (!user?.id || togglingStoreId) return;
    const nextStatus = !store.isBuka;
    setTogglingStoreId(store.id);

    try {
      const updated = await updateUMKMOpenStatus(store.id, user.id, nextStatus);
      setDataList((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));

      const pushRes = await notifyFollowersStoreStatusChanged({
        geraiId: updated.id,
        namaUsaha: updated.namaUsaha,
        isBuka: updated.isBuka,
        jamBuka: updated.jamBuka,
        jamTutup: updated.jamTutup,
      });

      const statusWord = updated.isBuka ? "BUKA" : "TUTUP";
      showToast(
        pushRes.sentCount > 0
          ? `Gerai kini ${statusWord} • Notifikasi terkirim ke ${pushRes.sentCount} pengikut.`
          : `Status gerai berhasil diubah menjadi ${statusWord}.`
      );
    } catch (err: any) {
      Alert.alert("Gagal Ubah Status", err?.message || "Tidak dapat mengubah status buka/tutup.");
    } finally {
      setTogglingStoreId(null);
    }
  };

  const openAddMenuModal = (item: UMKMKulinerData) => {
    setEditingMenu(null);
    setMenuTargetStore(item);
    setMenuNama("");
    setMenuHarga("18000");
    setMenuDeskripsi("");
  };

  const openEditMenuModal = (store: UMKMKulinerData, menu: MenuPopulerItem) => {
    setEditingMenu(menu);
    setMenuTargetStore(store);
    setMenuNama(menu.nama);
    setMenuHarga(String(menu.harga || 15000));
    setMenuDeskripsi(menu.deskripsi || "");
  };

  const closeMenuModal = () => {
    setMenuTargetStore(null);
    setEditingMenu(null);
  };

  const handleSaveMenu = async () => {
    if (!menuTargetStore || !user?.id) return;
    if (!menuNama.trim()) {
      Alert.alert("Perhatian", "Mohon isi nama menu terlebih dahulu.");
      return;
    }

    const parsedHarga = parseInt(menuHarga.replace(/[^0-9]/g, ""), 10) || 15000;
    const cleanNama = menuNama.trim();
    const targetStore = menuTargetStore;
    const targetMenu = editingMenu;

    setSavingMenu(true);
    try {
      if (targetMenu) {
        await updateMenuInUMKM(targetMenu.id, {
          nama: cleanNama,
          deskripsi: menuDeskripsi.trim() || "Menu sajian khas dari gerai UMKM pilihan.",
          harga: parsedHarga,
          isFavorit: targetMenu.isFavorit,
        });
        closeMenuModal();
        setMenuRefreshNonce((v) => v + 1);
        showToast(`Menu "${cleanNama}" berhasil diperbarui.`);
      } else {
        await addMenuToUMKM(targetStore.id, user.id, {
          nama: cleanNama,
          deskripsi: menuDeskripsi.trim() || "Menu sajian khas dari gerai UMKM pilihan.",
          harga: parsedHarga,
          isFavorit: false,
        });
        closeMenuModal();
        setMenuRefreshNonce((v) => v + 1);

        const pushRes = await notifyFollowersNewMenu({
          geraiId: targetStore.id,
          namaUsaha: targetStore.namaUsaha,
          menuNama: cleanNama,
          menuHarga: parsedHarga,
        });

        showToast(
          pushRes.sentCount > 0
            ? `Menu "${cleanNama}" disimpan • Notifikasi menu baru dikirim ke ${pushRes.sentCount} pengikut.`
            : `Menu "${cleanNama}" berhasil ditambahkan ke katalog.`
        );
      }
    } catch (err: any) {
      Alert.alert(
        targetMenu ? "Gagal Perbarui Menu" : "Gagal Tambah Menu",
        err?.message || "Tidak dapat menyimpan menu."
      );
    } finally {
      setSavingMenu(false);
    }
  };

  const handleDeleteMenu = async (menuId: string, menuName: string) => {
    const confirmRun = async () => {
      try {
        await deleteMenuFromUMKM(menuId);
        setMenuRefreshNonce((v) => v + 1);
        showToast(`Menu "${menuName}" berhasil dihapus.`);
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

  const loadReviewsForStore = async (store: UMKMKulinerData, showRefreshedNotice = false) => {
    setLoadingUlasan(true);
    try {
      const reviews = await getUlasanByGeraiId(store.id);
      setUlasanList(reviews);
      if (showRefreshedNotice) {
        setReviewModalNotice({
          type: "success",
          text: `Memuat ${reviews.length} ulasan pelanggan terbaru.`,
        });
      }
    } catch (err: any) {
      const msg = err?.message || "Tidak dapat mengambil ulasan.";
      setReviewModalNotice({ type: "error", text: msg });
      if (Platform.OS !== "web") {
        Alert.alert("Gagal Memuat Ulasan", msg);
      }
      setUlasanList([]);
    } finally {
      setLoadingUlasan(false);
    }
  };

  const openReviewModal = async (store: UMKMKulinerData) => {
    setReviewTargetStore(store);
    setReplyingToId(null);
    setReplyText("");
    setReviewModalNotice(null);
    await loadReviewsForStore(store, false);
  };

  const handleSendReply = async (reviewId: string) => {
    if (!reviewTargetStore || !user) {
      return;
    }
    const cleanReply = replyText.trim();
    if (!cleanReply) {
      setReviewModalNotice({
        type: "error",
        text: "Tuliskan isi balasan terlebih dahulu sebelum mengirim.",
      });
      return;
    }

    setSubmittingReply(true);
    setReviewModalNotice(null);
    try {
      const updated = await replyToUlasan({
        reviewId,
        pengirimEmail: user.email || "owner@petarasa.id",
        pengirimNama: reviewTargetStore.namaUsaha,
        teksPesan: cleanReply,
        role: "pemilik_gerai",
      });
      setUlasanList((prev) => prev.map((r) => (r.id === reviewId ? updated : r)));
      setReplyText("");
      setReviewModalNotice({
        type: "success",
        text: `Balasan terkirim (${updated.threadBalasan?.length || 1} pesan). Anda dapat langsung menulis pesan lanjutan.`,
      });
      showToast("Balasan ulasan berhasil dikirim.");
    } catch (err: any) {
      const msg = err?.message || "Tidak dapat mengirim balasan.";
      setReviewModalNotice({ type: "error", text: msg });
      if (Platform.OS !== "web") {
        Alert.alert("Gagal Membalas", msg);
      }
    } finally {
      setSubmittingReply(false);
    }
  };

  const handleDeleteReview = async (reviewId: string, reviewerName: string) => {
    const runDelete = async () => {
      const prev = ulasanList;
      setUlasanList((curr) => curr.filter((r) => r.id !== reviewId));
      try {
        await deleteUlasan(reviewId);
        const msg = `Ulasan dari "${reviewerName}" berhasil dihapus.`;
        setReviewModalNotice({ type: "success", text: msg });
        showToast(msg);
      } catch (err: any) {
        setUlasanList(prev);
        const msg = err?.message || "Tidak dapat menghapus ulasan.";
        setReviewModalNotice({ type: "error", text: msg });
        if (Platform.OS !== "web") {
          Alert.alert("Gagal Menghapus", msg);
        }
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
    showToast("Profil, foto, & jam operasional gerai berhasil diperbarui.");
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.navbar}>
        <View style={[styles.navbarInner, isCompact && styles.navbarInnerCompact]}>
          <View style={styles.navLeft}>
            <View style={styles.navBrandRow}>
              <Image
                source={require("@/assets/images/petarasa-logo.png")}
                style={[styles.navLogo, isCompact && styles.navLogoCompact]}
                resizeMode="contain"
              />
              <Text
                style={[styles.navBrandText, isCompact && styles.navBrandTextCompact]}
                numberOfLines={1}
              >
                {isCompact ? "KELOLA TOKO" : "KELOLA TOKO & MENU"}
              </Text>
            </View>
          </View>

          <View style={[styles.navRight, isCompact && styles.navRightCompact]}>
            <View style={styles.shadowBtnOuter}>
              <View style={styles.shadowBtnBackdrop} />
              <Pressable
                style={({ pressed }) => [
                  styles.navLogoutBtn,
                  isCompact && styles.navLogoutBtnCompact,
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

      {toastMessage ? (
        <View style={styles.toastBanner}>
          <View style={styles.toastInner}>
            <Ionicons name="checkmark-circle" size={16} color="#166534" />
            <Text style={styles.toastText}>{toastMessage}</Text>
            <Pressable onPress={() => setToastMessage(null)}>
              <Ionicons name="close" size={15} color="#111111" />
            </Pressable>
          </View>
        </View>
      ) : null}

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
          contentContainerStyle={[
            styles.listContent,
            isCompact && styles.listContentCompact,
          ]}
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
              followerCount={followerCounts[item.id] ?? 0}
              togglingStatus={togglingStoreId === item.id}
              onToggleOpenStatus={() => handleToggleOpenStatus(item)}
              onPressEdit={() => {
                setEditingStore(item);
              }}
              onPressUlasan={() => openReviewModal(item)}
              onPressAddMenu={() => openAddMenuModal(item)}
              onEditMenu={(menu) => openEditMenuModal(item, menu)}
              onDeleteMenu={handleDeleteMenu}
            />
          )}
          ListFooterComponent={
            <View style={styles.footerBox}>
              <Text style={styles.footerSubtext}>
                © 2026 PetaRasa UMKM • Kebijakan Privasi • Syarat Ketentuan
              </Text>
            </View>
          }
        />
      )}

      {/* Add / Edit Menu Modal */}
      <Modal
        visible={Boolean(menuTargetStore)}
        transparent
        animationType="fade"
        onRequestClose={closeMenuModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalOuter}>
            <View style={styles.modalShadow} />
            <View style={styles.modalCard}>
              <Text style={[styles.modalTitle, { marginBottom: 16 }]}>
                {editingMenu ? "EDIT MENU" : "TAMBAH MENU BARU"}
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
                    onPress={closeMenuModal}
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
                    onPress={handleSaveMenu}
                    disabled={savingMenu}
                  >
                    {savingMenu ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Text style={styles.btnText}>
                        {editingMenu ? "SIMPAN PERUBAHAN" : "SIMPAN MENU"}
                      </Text>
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
          setReviewTargetStore(null);
          setReviewModalNotice(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalOuter, { maxWidth: 780, maxHeight: "90%" }]}>
            <View style={styles.modalShadow} />
            <View style={[styles.modalCard, { maxHeight: "100%", flexShrink: 1 }]}>
              <View style={styles.reviewModalHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.modalTitle, { marginBottom: 0 }]}>
                    ULASAN PELANGGAN ({ulasanList.length})
                  </Text>
                </View>

                <Pressable
                  style={({ pressed }) => [
                    styles.outlineBtn,
                    pressed && styles.btnPressed,
                    loadingUlasan && { opacity: 0.6 },
                  ]}
                  onPress={() => {
                    if (reviewTargetStore) {
                      loadReviewsForStore(reviewTargetStore, true);
                    }
                  }}
                  disabled={loadingUlasan}
                >
                  <Ionicons name="refresh-outline" size={14} color="#111111" />
                  {!isCompact && <Text style={styles.btnText}>MUAT ULANG</Text>}
                </Pressable>
              </View>

              {reviewModalNotice && (
                <View
                  style={[
                    styles.modalNoticeBanner,
                    reviewModalNotice.type === "error"
                      ? styles.modalNoticeError
                      : styles.modalNoticeSuccess,
                  ]}
                >
                  <Ionicons
                    name={
                      reviewModalNotice.type === "error"
                        ? "alert-circle-outline"
                        : "checkmark-circle-outline"
                    }
                    size={15}
                    color={reviewModalNotice.type === "error" ? "#991B1B" : "#166534"}
                  />
                  <Text
                    style={[
                      styles.modalNoticeText,
                      reviewModalNotice.type === "error" && styles.modalNoticeTextError,
                    ]}
                  >
                    {reviewModalNotice.text}
                  </Text>
                  <Pressable onPress={() => setReviewModalNotice(null)} hitSlop={6}>
                    <Ionicons name="close" size={14} color="#111111" />
                  </Pressable>
                </View>
              )}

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
                  style={[styles.reviewListScroll, { maxHeight: reviewScrollMaxHeight }]}
                  contentContainerStyle={{ paddingBottom: 6 }}
                  showsVerticalScrollIndicator={true}
                  keyboardShouldPersistTaps="handled"
                >
                  {ulasanList.map((rev) => {
                    const isReplyingHere = replyingToId === rev.id;
                    const replies = rev.threadBalasan || [];
                    return (
                      <View key={rev.id} style={styles.reviewCard}>
                        <View style={styles.reviewCardHeader}>
                          <View style={styles.reviewAuthorRow}>
                            <Text style={styles.reviewAuthor}>{rev.namaPengulas}</Text>
                            <Text style={styles.reviewMeta}>
                              ★ {rev.ratingBintang}/5 • {rev.tanggalUlasan}
                            </Text>
                          </View>

                          <View
                            style={[
                              styles.reviewHeaderActions,
                              isCompact && styles.actionBtnRowCompact,
                            ]}
                          >
                            <Pressable
                              style={[
                                styles.replyHeaderBtn,
                                isCompact && styles.actionBtnCompact,
                              ]}
                              onPress={() => {
                                if (isReplyingHere) {
                                  setReplyingToId(null);
                                  setReplyText("");
                                } else {
                                  setReplyingToId(rev.id);
                                  setReplyText("");
                                  setReviewModalNotice(null);
                                }
                              }}
                            >
                              <Ionicons
                                name="chatbubble-ellipses-outline"
                                size={isCompact ? 10 : 12}
                                color="#111111"
                              />
                              <Text
                                style={[
                                  styles.replyHeaderBtnText,
                                  isCompact && styles.actionBtnTextCompact,
                                ]}
                              >
                                BALAS
                              </Text>
                            </Pressable>

                            <Pressable
                              style={[
                                styles.deleteBtn,
                                isCompact && styles.actionBtnCompact,
                              ]}
                              onPress={() => handleDeleteReview(rev.id, rev.namaPengulas)}
                            >
                              <Ionicons
                                name="trash-outline"
                                size={isCompact ? 10 : 12}
                                color="#991B1B"
                              />
                              <Text
                                style={[
                                  styles.deleteBtnText,
                                  isCompact && styles.actionBtnTextCompact,
                                ]}
                              >
                                HAPUS
                              </Text>
                            </Pressable>
                          </View>
                        </View>

                        <Text style={styles.reviewBody}>{rev.isiUlasan}</Text>

                        {replies.length > 0 && (
                          <View style={styles.replyListBox}>
                            <Text style={styles.replyCountLabel}>
                              RIWAYAT BALASAN ({replies.length} PESAN)
                            </Text>
                            <ScrollView
                              style={styles.replyThreadScroll}
                              contentContainerStyle={styles.replyThreadScrollContent}
                              nestedScrollEnabled={true}
                              showsVerticalScrollIndicator={true}
                            >
                              {replies.map((rep) => {
                                const isOwnerReply = rep.role === "pemilik_gerai";
                                return (
                                  <View
                                    key={rep.id}
                                    style={[
                                      styles.replyItem,
                                      !isOwnerReply && styles.replyItemCustomer,
                                    ]}
                                  >
                                    <View style={styles.replyHeaderRow}>
                                      <Ionicons
                                        name={isOwnerReply ? "storefront" : "person"}
                                        size={11}
                                        color={isOwnerReply ? "#1E5647" : "#111111"}
                                      />
                                      <Text style={styles.replyAuthor}>{rep.pengirimNama}</Text>
                                      <View
                                        style={[
                                          styles.replyRoleBadge,
                                          !isOwnerReply && styles.replyRoleBadgeCustomer,
                                        ]}
                                      >
                                        <Text style={styles.replyRoleBadgeText}>
                                          {isOwnerReply ? "PEMILIK" : "PELANGGAN"}
                                        </Text>
                                      </View>
                                    </View>
                                    <Text style={styles.replyBody}>{rep.teksPesan}</Text>
                                    {rep.waktuKirim ? (
                                      <Text style={styles.replyTimeText}>{rep.waktuKirim}</Text>
                                    ) : null}
                                  </View>
                                );
                              })}
                            </ScrollView>
                          </View>
                        )}

                        {isReplyingHere && (
                          <View style={styles.inlineReplyBox}>
                            <Text style={styles.inlineReplyLabel}>
                              BALAS SEBAGAI {reviewTargetStore?.namaUsaha}
                            </Text>
                            <TextInput
                              style={styles.replyTextInput}
                              placeholder="Tulis balasan resmi gerai untuk pelanggan..."
                              placeholderTextColor="#74787C"
                              value={replyText}
                              onChangeText={setReplyText}
                              multiline
                              scrollEnabled
                            />
                            <View style={styles.reviewActionsRow}>
                              <Pressable
                                style={styles.outlineBtn}
                                onPress={() => {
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
                      setReviewTargetStore(null);
                      setReviewModalNotice(null);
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
