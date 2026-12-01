import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";

import { KategoriKuliner, UMKMKulinerData } from "@/types/umkm";
import { getDaftarUMKM, getFollowedGeraiIds } from "@/services/umkmService";
import { useAuth } from "@/context/AuthContext";
import { PushNotificationModal } from "@/components/PushNotificationModal";
import { styles } from "@/styles/umkmStyles";

type SortMode = "skor" | "az" | "za";

const SORT_LABELS: Record<SortMode, string> = {
  skor: "SKOR TERTINGGI",
  az: "A - Z",
  za: "Z - A",
};

const KATEGORI_KULINER_LIST: KategoriKuliner[] = [
  "Semua",
  "Makanan Berat",
  "Minuman & Kopi",
  "Snack & Oleh-oleh",
  "Frozen Food",
  "Bakery & Pastry",
  "Katering",
];

interface CatalogToolbarProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  showSortMenu: boolean;
  setShowSortMenu: React.Dispatch<React.SetStateAction<boolean>>;
  selectedCategory: KategoriKuliner;
  setSelectedCategory: (cat: KategoriKuliner) => void;
  filteredCount: number;
  totalCount: number;
  displayUserName: string;
  isStoreOwner: boolean;
  isCompact: boolean;
}

function CatalogToolbar({
  searchQuery,
  setSearchQuery,
  sortMode,
  setSortMode,
  showSortMenu,
  setShowSortMenu,
  selectedCategory,
  setSelectedCategory,
  filteredCount,
  totalCount,
  displayUserName,
  isStoreOwner,
  isCompact,
}: CatalogToolbarProps) {
  return (
    <View style={{ zIndex: 30 }}>
      {/* 1. Search Input + Sort Button Row */}
      <View style={[styles.toolbarRow, isCompact && styles.toolbarRowCompact]}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#74787C" />
          <TextInput
            placeholder="Cari kedai kuliner, pemilik, atau kota..."
            placeholderTextColor="#74787C"
            value={searchQuery}
            onChangeText={setSearchQuery}
            style={styles.searchInput}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery("")} hitSlop={8}>
              <Ionicons name="close-circle" size={18} color="#74787C" />
            </Pressable>
          )}
        </View>

        <View style={styles.sortWrapper}>
          <View style={styles.sortBtnOuter}>
            <View style={styles.sortBtnShadow} />
            <Pressable
              style={({ pressed }) => [styles.sortBtn, pressed && styles.btnPressed]}
              onPress={() => setShowSortMenu((prev) => !prev)}
            >
              <Text style={styles.sortBtnText}>URUTKAN: {SORT_LABELS[sortMode]}</Text>
              <Ionicons
                name={showSortMenu ? "chevron-up" : "chevron-down"}
                size={15}
                color="#111111"
              />
            </Pressable>
          </View>

          {showSortMenu && (
            <View style={styles.sortDropdown}>
              {(["skor", "az", "za"] as SortMode[]).map((mode) => {
                const active = sortMode === mode;
                return (
                  <Pressable
                    key={mode}
                    style={[
                      styles.sortOptionItem,
                      active && styles.sortOptionItemActive,
                    ]}
                    onPress={() => {
                      setSortMode(mode);
                      setShowSortMenu(false);
                    }}
                  >
                    <Text style={styles.sortOptionText}>{SORT_LABELS[mode]}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* 2. Category Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryScrollContent}
      >
        {KATEGORI_KULINER_LIST.map((item) => {
          const isSelected = selectedCategory === item;
          return (
            <Pressable
              key={item}
              onPress={() => setSelectedCategory(item)}
              style={[
                styles.categoryChip,
                isSelected && styles.categoryChipActive,
              ]}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  isSelected && styles.categoryChipTextActive,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* 3. User Status & Count Bar */}
      <View style={styles.metaStrip}>
        <View style={styles.metaLeft}>
          <Text style={styles.metaGreeting} numberOfLines={1}>
            Halo, {displayUserName}
          </Text>
          <View style={isStoreOwner ? styles.roleBadgeOwner : styles.roleBadgeGuest}>
            <Text
              style={isStoreOwner ? styles.roleBadgeOwnerText : styles.roleBadgeGuestText}
            >
              {isStoreOwner ? "PEMILIK TOKO" : "PENGUNJUNG"}
            </Text>
          </View>
        </View>

        <Text style={styles.metaCountText}>
          {filteredCount} / {totalCount} GERAI KULINER
        </Text>
      </View>
    </View>
  );
}

function ListFooter() {
  return (
    <View style={styles.footerBox}>
      <Text style={styles.footerText}>PETARASA UMKM • PRAKTIKUM PEMROGRAMAN MOBILE</Text>
      <Text style={styles.footerSubtext}>
        Laboratorium Informatika • Universitas Muhammadiyah Malang
      </Text>
    </View>
  );
}

export default function Index() {
  const router = useRouter();
  const { user, isStoreOwner } = useAuth();
  const { width } = useWindowDimensions();

  const isDesktopNav = width >= 768;
  const isCompactToolbar = width < 640;
  const numColumns = width >= 1060 ? 4 : width >= 760 ? 3 : width >= 520 ? 2 : 1;
  const horizontalPadding = width < 520 ? 16 : 20;
  const innerWidth = Math.min(width, 1180) - horizontalPadding * 2;
  const gridGap = 18;
  const cardWidth =
    numColumns === 1
      ? innerWidth
      : Math.floor((innerWidth - gridGap * (numColumns - 1)) / numColumns);

  const [allUMKM, setAllUMKM] = useState<UMKMKulinerData[]>([]);
  const [followedIds, setFollowedIds] = useState<Set<string>>(new Set());
  const [notifModalOpen, setNotifModalOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [sortMode, setSortMode] = useState<SortMode>("skor");
  const [showSortMenu, setShowSortMenu] = useState<boolean>(false);
  const [selectedCategory, setSelectedCategory] = useState<KategoriKuliner>("Semua");
  const [filteredUMKM, setFilteredUMKM] = useState<UMKMKulinerData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const hasLoadedRef = useRef(false);

  const loadData = useCallback(
    async (backgroundRefresh = false) => {
      if (backgroundRefresh) setIsRefreshing(true);
      else setIsLoading(true);
      setErrorMessage(null);

      try {
        const [data, followed] = await Promise.all([
          getDaftarUMKM(),
          user?.id ? getFollowedGeraiIds(user.id) : Promise.resolve([]),
        ]);
        setAllUMKM(data);
        setFollowedIds(new Set(followed));
        hasLoadedRef.current = true;
      } catch (err: any) {
        console.error("Gagal memuat data Supabase:", err);
        setErrorMessage(err?.message || "Gagal menghubungi database Supabase.");
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [user?.id]
  );

  useFocusEffect(
    useCallback(() => {
      loadData(hasLoadedRef.current);
    }, [loadData])
  );

  useEffect(() => {
    const hasil = allUMKM.filter((item) => {
      const matchCategory =
        selectedCategory === "Semua" || item.kategori === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        item.namaUsaha.toLowerCase().includes(q) ||
        item.namaPemilik.toLowerCase().includes(q) ||
        item.lokasiKota.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });

    const sorted = [...hasil].sort((a, b) => {
      if (sortMode === "az") return a.namaUsaha.localeCompare(b.namaUsaha);
      if (sortMode === "za") return b.namaUsaha.localeCompare(a.namaUsaha);
      return b.skorTotal - a.skorTotal;
    });

    setFilteredUMKM(sorted);
  }, [searchQuery, selectedCategory, sortMode, allUMKM]);

  function getStatusBadge(skor: number) {
    if (skor >= 85) {
      return {
        label: "Sangat Layak",
        bgBadge: "#52B79B",
        textBadge: "#111111",
      };
    } else if (skor >= 70) {
      return {
        label: "Cukup Layak",
        bgBadge: "#E4E6E8",
        textBadge: "#111111",
      };
    } else if (skor >= 55) {
      return {
        label: "Pembinaan",
        bgBadge: "#74787C",
        textBadge: "#F4F4F4",
      };
    } else {
      return {
        label: "Risiko Tinggi",
        bgBadge: "#FEE2E2",
        textBadge: "#991B1B",
      };
    }
  }

  const displayUserName =
    user?.user_metadata?.nama_lengkap ||
    user?.email?.split("@")[0] ||
    "Pengguna";

  const renderUMKMCard = ({ item }: { item: UMKMKulinerData }) => {
    const status = getStatusBadge(item.skorTotal);
    const clampedScore = Math.min(100, Math.max(0, item.skorTotal));

    return (
      <View style={[styles.cardOuter, { width: cardWidth }]}>
        <View style={styles.cardShadowBackdrop} />

        <View style={styles.card}>
          {/* Top Thumbnail */}
          <Pressable
            style={styles.cardImageBox}
            onPress={() => router.push(`/umkm/${item.id}`)}
          >
            <Image
              source={item.fotoLocal ? item.fotoLocal : { uri: item.fotoUrl }}
              style={styles.cardImage}
              resizeMode="cover"
            />
            <View
              style={[
                styles.cardOpenCorner,
                item.isBuka ? styles.cardOpenCornerOpen : styles.cardOpenCornerClosed,
              ]}
            >
              <Ionicons
                name={item.isBuka ? "checkmark-circle" : "close-circle"}
                size={11}
                color={item.isBuka ? "#166534" : "#991B1B"}
              />
              <Text
                style={
                  item.isBuka ? styles.cardOpenCornerTextOpen : styles.cardOpenCornerTextClosed
                }
              >
                {item.isBuka ? "BUKA" : "TUTUP"}
              </Text>
            </View>
            <View style={styles.cardScoreCorner}>
              <Text style={styles.cardScoreCornerText}>★ {item.skorTotal}</Text>
            </View>
          </Pressable>

          {/* Body */}
          <View style={styles.cardBody}>
            <View>
              <View style={styles.cardTopBlock}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.businessName} numberOfLines={2}>
                    {item.namaUsaha}
                  </Text>
                  <View
                    style={[
                      styles.statusBadge,
                      { backgroundColor: status.bgBadge },
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        { color: status.textBadge },
                      ]}
                    >
                      {status.label}
                    </Text>
                  </View>
                </View>

                <Text style={styles.cardDescription} numberOfLines={2}>
                  {item.lokasiKota}
                </Text>
              </View>

              {/* Progress / Audit Score Bar */}
              <View style={styles.progressSection}>
                <View style={styles.progressHeaderRow}>
                  <Text style={styles.progressPercentText}>{clampedScore}%</Text>
                  <Text style={styles.progressMetaText}>SKOR AUDIT / 100</Text>
                </View>
                <View style={styles.progressTrack}>
                  <View
                    style={[
                      styles.progressFill,
                      { width: `${clampedScore}%` },
                    ]}
                  />
                </View>
              </View>

              {/* Metadata Outline Tags */}
              <View style={styles.tagsContainer}>
                <View style={styles.metaTag}>
                  <Text style={styles.metaTagText} numberOfLines={1}>
                    {item.kategori}
                  </Text>
                </View>
                <View style={styles.metaTag}>
                  <Text style={styles.metaTagText} numberOfLines={1}>
                    {item.namaPemilik}
                  </Text>
                </View>
                {item.sertifikatHalal && (
                  <View style={styles.metaTagHalal}>
                    <Text style={styles.metaTagHalalText}>HALAL</Text>
                  </View>
                )}
                {followedIds.has(item.id) && (
                  <View style={styles.metaTagFollowed}>
                    <Ionicons name="notifications" size={10} color="#111111" />
                    <Text style={styles.metaTagFollowedText}>DIIKUTI</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Bottom Action CTA Button */}
            <View style={styles.cardBtnOuter}>
              <View style={styles.cardBtnShadow} />
              <Pressable
                style={({ pressed }) => [
                  styles.cardBtn,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => router.push(`/umkm/${item.id}`)}
              >
                <Text style={styles.cardBtnText}>LIHAT DETAIL</Text>
                <Ionicons name="arrow-forward" size={14} color="#111111" />
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Sticky Top Navbar */}
      <View style={styles.navbar}>
        <View style={styles.navbarInner}>
          <Pressable
            style={styles.navbarBrand}
            onPress={() => {
              setSelectedCategory("Semua");
              setSearchQuery("");
            }}
          >
            <Image
              source={require("@/assets/images/petarasa-logo.png")}
              style={styles.navbarLogo}
              resizeMode="contain"
            />
            <Text style={styles.navbarBrandText} numberOfLines={1}>
              {isDesktopNav ? "PETARASA UMKM" : "PETARASA"}
            </Text>
          </Pressable>

          <View style={styles.navbarRight}>
            {isDesktopNav && (
              <Pressable
                style={styles.navLinkBtn}
                onPress={() => router.push("/about")}
              >
                <Text style={styles.navLinkText}>TENTANG</Text>
              </Pressable>
            )}

            <View style={styles.navActionOuter}>
              <View style={styles.navActionShadow} />
              <Pressable
                style={({ pressed }) => [
                  styles.navOutlineBtn,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => {
                  setNotifModalOpen(true);
                }}
              >
                <Ionicons name="notifications-outline" size={14} color="#111111" />
                {isDesktopNav && <Text style={styles.navOutlineBtnText}>NOTIF</Text>}
              </Pressable>
            </View>

            <View style={styles.navActionOuter}>
              <View style={styles.navActionShadow} />
              <Pressable
                style={({ pressed }) => [
                  styles.navOutlineBtn,
                  pressed && styles.btnPressed,
                ]}
                onPress={() => router.push("/(admin)/profil-asesor")}
              >
                <Text style={styles.navOutlineBtnText}>
                  {isDesktopNav ? "AKUN SAYA" : "AKUN"}
                </Text>
                <Ionicons name="chevron-down" size={13} color="#111111" />
              </Pressable>
            </View>
          </View>
        </View>
      </View>

      {/* Main Responsive Neobrutalist Grid */}
      <FlatList
        key={`grid-cols-${numColumns}`}
        data={filteredUMKM}
        keyExtractor={(item) => item.id}
        renderItem={renderUMKMCard}
        numColumns={numColumns}
        columnWrapperStyle={numColumns > 1 ? styles.columnWrapper : undefined}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <CatalogToolbar
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            sortMode={sortMode}
            setSortMode={setSortMode}
            showSortMenu={showSortMenu}
            setShowSortMenu={setShowSortMenu}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            filteredCount={filteredUMKM.length}
            totalCount={allUMKM.length}
            displayUserName={displayUserName}
            isStoreOwner={isStoreOwner}
            isCompact={isCompactToolbar}
          />
        }
        ListHeaderComponentStyle={{ zIndex: 30 }}
        ListFooterComponent={<ListFooter />}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
        refreshing={isRefreshing}
        onRefresh={() => loadData(true)}
        ListEmptyComponent={
          isLoading ? (
            <View style={styles.stateBoxOuter}>
              <View style={styles.stateBoxShadow} />
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color="#52B79B" />
                <Text style={styles.stateTitle}>MEMUAT KATALOG GERAI...</Text>
                <Text style={styles.stateSubtitle}>
                  Menghubungkan ke database kuliner UMKM petaRasa di Supabase.
                </Text>
              </View>
            </View>
          ) : errorMessage ? (
            <View style={styles.stateBoxOuter}>
              <View style={styles.stateBoxShadow} />
              <View style={styles.stateBox}>
                <Ionicons name="cloud-offline-outline" size={44} color="#DC2626" />
                <Text style={styles.stateTitle}>GAGAL MEMUAT DATA SUPABASE</Text>
                <Text style={styles.stateSubtitle}>{errorMessage}</Text>
                <View style={[styles.cardBtnOuter, { marginTop: 18 }]}>
                  <View style={styles.cardBtnShadow} />
                  <Pressable
                    style={({ pressed }) => [
                      styles.cardBtn,
                      { paddingHorizontal: 20 },
                      pressed && styles.btnPressed,
                    ]}
                    onPress={() => loadData(true)}
                  >
                    <Text style={styles.cardBtnText}>COBA HUBUNGKAN LAGI</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.stateBoxOuter}>
              <View style={styles.stateBoxShadow} />
              <View style={styles.stateBox}>
                <Ionicons name="restaurant-outline" size={42} color="#74787C" />
                <Text style={styles.stateTitle}>GERAI TIDAK DITEMUKAN</Text>
                <Text style={styles.stateSubtitle}>
                  Tidak ada usaha kuliner yang cocok dengan filter pencarian saat ini.
                </Text>
              </View>
            </View>
          )
        }
      />

      {/* Mobile-Only Bottom Nav Bar */}
      {!isDesktopNav && (
        <View style={styles.bottomNavBar}>
          <Pressable
            style={[styles.bottomNavItem, styles.bottomNavItemActive]}
            onPress={() => {}}
          >
            <Ionicons name="home" size={18} color="#111111" />
            <Text style={[styles.bottomNavText, styles.bottomNavTextActive]}>
              Beranda
            </Text>
          </Pressable>

          <Pressable
            style={styles.bottomNavItem}
            onPress={() => router.push("/about")}
          >
            <Ionicons name="people-outline" size={18} color="#74787C" />
            <Text style={styles.bottomNavText}>Tentang</Text>
          </Pressable>

          <Pressable
            style={styles.bottomNavItem}
            onPress={() => router.push("/(admin)/profil-asesor")}
          >
            <Ionicons name="person-outline" size={18} color="#74787C" />
            <Text style={styles.bottomNavText}>Akun</Text>
          </Pressable>
        </View>
      )}
      <PushNotificationModal
        visible={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
      />
    </SafeAreaView>
  );
}
