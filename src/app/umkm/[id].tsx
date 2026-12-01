import React, { useState, useEffect } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import {
  createUlasan,
  followGerai,
  getFollowerCountByGerai,
  getUMKMById,
  getUlasanByGeraiId,
  isFollowingGerai,
  unfollowGerai,
} from "@/services/umkmService";
import {
  StoreReminderIds,
  cancelStoreRemindersByGeraiId,
  getStoreReminderRecord,
  scheduleQuickStoreStatusPreview,
  scheduleStoreOpenCloseReminders,
} from "@/services/notificationService";
import { useAuth } from "@/context/AuthContext";
import { PushNotificationModal } from "@/components/PushNotificationModal";
import { MenuPaginationBar } from "@/components/MenuPaginationBar";
import { usePaginatedMenus } from "@/hooks/use-paginated-menus";
import { UMKMKulinerData } from "@/types/umkm";
import { UlasanKuliner } from "@/types/ulasan";
import { styles } from "@/styles/detailStyles";

export default function DetailAuditScreen() {
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [gerai, setGerai] = useState<UMKMKulinerData | null>(null);
  const [ulasanList, setUlasanList] = useState<UlasanKuliner[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [newRating, setNewRating] = useState<number>(5);
  const [newComment, setNewComment] = useState<string>("");
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [notifModalOpen, setNotifModalOpen] = useState<boolean>(false);

  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [followerCount, setFollowerCount] = useState<number>(0);
  const [togglingFollow, setTogglingFollow] = useState<boolean>(false);
  const [reminderRecord, setReminderRecord] = useState<StoreReminderIds | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 4500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const activeTab = tab || "menu";
  const {
    items: menuList,
    totalCount: totalMenuCount,
    totalPages: totalMenuPages,
    page: menuPage,
    pageSize: menuPageSize,
    searchQuery: menuSearchQuery,
    loading: loadingMenus,
    setSearchQuery: setMenuSearchQuery,
    goToPage: goToMenuPage,
  } = usePaginatedMenus(id, 25);

  useEffect(() => {
    let isMounted = true;
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);

    Promise.all([
      getUMKMById(id),
      getUlasanByGeraiId(id),
      user?.id ? isFollowingGerai(id, user.id) : Promise.resolve(false),
      getFollowerCountByGerai(id),
      getStoreReminderRecord(id),
    ])
      .then(([place, reviews, following, count, reminder]) => {
        if (!isMounted) return;
        setGerai(place);
        setUlasanList(reviews);
        setIsFollowing(following);
        setFollowerCount(count);
        setReminderRecord(reminder);
      })
      .catch((err: any) => {
        if (!isMounted) return;
        console.error("Gagal memuat detail gerai:", err);
        setErrorMessage(err?.message || "Gagal memuat data gerai dari Supabase.");
      })
      .finally(() => {
        if (!isMounted) return;
        setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [id, user?.id]);

  const rataRataRating =
    ulasanList.length > 0
      ? (
          ulasanList.reduce((acc, curr) => acc + curr.ratingBintang, 0) / ulasanList.length
        ).toFixed(1)
      : "5.0";

  const handleKembali = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/");
    }
  };

  const gantiTab = (namaTab: string) => {
    router.setParams({ tab: namaTab });
  };

  const handleToggleFollowGerai = async () => {
    if (!gerai || !user?.id || togglingFollow) return;
    setTogglingFollow(true);

    try {
      if (isFollowing) {
        await unfollowGerai(gerai.id, user.id);
        await cancelStoreRemindersByGeraiId(gerai.id);
        setIsFollowing(false);
        setReminderRecord(null);
        setFollowerCount((prev) => Math.max(0, prev - 1));
        setToastMessage(
          `Berhenti mengikuti ${gerai.namaUsaha}. Jadwal notifikasi gerai ini telah dibatalkan.`
        );
      } else {
        await followGerai(gerai.id, user.id);
        const scheduleRes = await scheduleStoreOpenCloseReminders({
          geraiId: gerai.id,
          namaUsaha: gerai.namaUsaha,
          jamBuka: gerai.jamBuka,
          jamTutup: gerai.jamTutup,
        });
        setIsFollowing(true);
        setReminderRecord(scheduleRes.record);
        setFollowerCount((prev) => prev + 1);
        setToastMessage(scheduleRes.message);
      }
    } catch (err: any) {
      Alert.alert("Notifikasi Gerai", err?.message || "Gagal memperbarui status ikuti gerai.");
    } finally {
      setTogglingFollow(false);
    }
  };

  const handleQuickStatusNotifPreview = async (status: "buka" | "tutup") => {
    if (!gerai) return;
    try {
      const res = await scheduleQuickStoreStatusPreview({
        geraiId: gerai.id,
        namaUsaha: gerai.namaUsaha,
        status,
        delaySeconds: 5,
      });
      if (res.notificationId) {
      }
      setToastMessage(res.message);
    } catch (err: any) {
      setToastMessage(err?.message || "Gagal menjadwalkan notifikasi lokal.");
    }
  };

  const handleKirimUlasan = async () => {
    if (!gerai || !user) return;
    const cleanText = newComment.trim();
    if (!cleanText) {
      if (Platform.OS !== "web") {
        Alert.alert("Perhatian", "Tuliskan komentar ulasan Anda terlebih dahulu.");
      }
      return;
    }

    setSubmittingReview(true);
    try {
      const reviewerName =
        user.user_metadata?.nama_lengkap ||
        user.email?.split("@")[0] ||
        "Pengguna petaRasa";

      const created = await createUlasan({
        geraiId: gerai.id,
        userId: user.id,
        emailPengulas: user.email || "user@petarasa.id",
        namaPengulas: reviewerName,
        ratingBintang: newRating,
        isiUlasan: cleanText,
      });

      setUlasanList((prev) => [created, ...prev]);
      setNewComment("");
      setNewRating(5);
    } catch (err: any) {
      Alert.alert("Gagal Mengirim", err?.message || "Tidak dapat menyimpan ulasan.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const renderStars = (rating: number) => (
    <View style={styles.starsRow}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Ionicons
          key={star}
          name={star <= rating ? "star" : "star-outline"}
          size={13}
          color="#111111"
        />
      ))}
    </View>
  );

  const formatRupiah = (nominal: number): string => {
    return "Rp " + nominal.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const activeHeaderTitle =
    activeTab === "menu"
      ? `MENU POPULER (${totalMenuCount.toLocaleString("id-ID")})`
      : activeTab === "ulasan"
      ? `ULASAN PENGGUNA (${ulasanList.length})`
      : `MENU & ULASAN LENGKAP`;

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
                onPress={handleKembali}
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
                <Text style={styles.navBrandText} numberOfLines={1}>
                  DETAIL GERAI UMKM
                </Text>
              </View>
            )}
          </View>

          {gerai && (
            <View style={[styles.navRight, { flexDirection: "row", alignItems: "center", gap: 8 }]}>
              <View style={styles.shadowBtnOuter}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [styles.navNotifBtn, pressed && styles.btnPressed]}
                  onPress={() => {
                    setNotifModalOpen(true);
                  }}
                >
                  <Ionicons name="notifications-outline" size={14} color="#111111" />
                  {!isCompact && <Text style={styles.btnText}>NOTIF</Text>}
                </Pressable>
              </View>

              <View style={styles.navScoreBadge}>
                <Text style={styles.navScoreText}>★ {gerai.skorTotal} / 100</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {toastMessage ? (
        <View style={styles.toastBanner}>
          <View style={styles.toastInner}>
            <Ionicons name="notifications" size={15} color="#166534" />
            <Text style={styles.toastText}>{toastMessage}</Text>
            <Pressable onPress={() => setToastMessage(null)}>
              <Ionicons name="close" size={15} color="#111111" />
            </Pressable>
          </View>
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.scrollContent}>
          <View style={styles.cardOuter}>
            <View style={styles.cardShadowBackdrop} />
            <View style={[styles.card, styles.stateCardBox]}>
              <ActivityIndicator size="large" color="#52B79B" />
              <Text style={styles.stateTitle}>MEMUAT DETAIL GERAI...</Text>
              <Text style={styles.stateSubtitle}>
                Mengambil profil usaha, daftar menu, dan ulasan dari database Supabase.
              </Text>
            </View>
          </View>
        </View>
      ) : errorMessage || !gerai ? (
        <View style={styles.scrollContent}>
          <View style={styles.cardOuter}>
            <View style={styles.cardShadowBackdrop} />
            <View style={[styles.card, styles.stateCardBox]}>
              <Ionicons name="alert-circle-outline" size={46} color="#DC2626" />
              <Text style={styles.stateTitle}>GANGGUAN MEMUAT DATA</Text>
              <Text style={styles.stateSubtitle}>
                {errorMessage || "Data gerai kuliner tidak ditemukan di database."}
              </Text>
              <View style={[styles.shadowBtnOuter, { marginTop: 18 }]}>
                <View style={styles.shadowBtnBackdrop} />
                <Pressable
                  style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
                  onPress={handleKembali}
                >
                  <Ionicons name="arrow-back" size={14} color="#111111" />
                  <Text style={styles.btnText}>KEMBALI KE DASHBOARD</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* SECTION 1: PROFIL GERAI UMKM (Matches INSTRUKTUR Card in reference) */}
          <Text style={styles.sectionHeading}>PROFIL GERAI UMKM</Text>

          <View style={styles.cardOuter}>
            <View style={styles.cardShadowBackdrop} />
            <View style={styles.card}>
              {/* Store Banner Photo */}
              <View style={styles.bannerBox}>
                <Image
                  source={gerai.fotoLocal ? gerai.fotoLocal : { uri: gerai.fotoUrl }}
                  style={styles.bannerImage}
                  resizeMode="cover"
                />
                <View style={styles.bannerStatusOverlay}>
                  <Text style={styles.bannerStatusText}>{gerai.statusKelayakan}</Text>
                </View>
              </View>

              {/* Identity Row */}
              <View style={[styles.profileBody, isCompact && styles.profileBodyCompact]}>
                <View style={styles.avatarCircle}>
                  <Ionicons name="storefront" size={28} color="#111111" />
                </View>

                <View style={styles.profileInfoCol}>
                  <View style={styles.titleRow}>
                    <Text style={styles.storeTitle}>{gerai.namaUsaha}</Text>
                    <View style={styles.categoryBadge}>
                      <Text style={styles.categoryBadgeText}>{gerai.kategori}</Text>
                    </View>
                  </View>

                  <Text style={styles.metaLine}>
                    PEMILIK: {gerai.namaPemilik} • BERDIRI {gerai.tahunBerdiri}
                    {gerai.sertifikatHalal ? " • HALAL" : ""}
                  </Text>

                  <Text style={styles.addressText}>{gerai.lokasiKota}</Text>

                  <View style={styles.openStatusRow}>
                    <View style={gerai.isBuka ? styles.openBadge : styles.closedBadge}>
                      <Ionicons
                        name={gerai.isBuka ? "checkmark-circle" : "close-circle"}
                        size={12}
                        color={gerai.isBuka ? "#166534" : "#991B1B"}
                      />
                      <Text style={gerai.isBuka ? styles.openBadgeText : styles.closedBadgeText}>
                        {gerai.isBuka ? "SEDANG BUKA" : "SEDANG TUTUP"} • {gerai.jamBuka} -{" "}
                        {gerai.jamTutup}
                      </Text>
                    </View>

                    <View style={styles.followerCountBadge}>
                      <Ionicons name="people-outline" size={12} color="#111111" />
                      <Text style={styles.followerCountText}>{followerCount} PENGIKUT</Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={styles.followPanel}>
                  <View style={styles.followPanelTop}>
                    <View style={styles.followPanelInfo}>
                      <Text style={styles.followPanelTitle}>
                        {isFollowing
                          ? "NOTIFIKASI GERAI BUKA, TUTUP & MENU BARU AKTIF"
                          : "IKUTI GERAI INI UNTUK NOTIFIKASI BUKA / TUTUP"}
                      </Text>
                      <Text style={styles.followPanelSub}>
                        {isFollowing
                          ? reminderRecord
                            ? `Jadwal pengingat lokal harian: Buka ${reminderRecord.jamBuka} & Tutup ${reminderRecord.jamTutup} (+ push real-time dari pemilik).`
                            : `Anda mengikuti ${gerai.namaUsaha}. Anda akan mendapat notifikasi saat gerai buka, tutup, atau merilis menu baru.`
                          : `Dapatkan notifikasi terjadwal jam buka (${gerai.jamBuka}), jam tutup (${gerai.jamTutup}), serta info menu baru.`}
                      </Text>
                    </View>

                    <View style={styles.shadowBtnOuter}>
                      <View style={styles.shadowBtnBackdrop} />
                      <Pressable
                        style={({ pressed }) => [
                          isFollowing ? styles.unfollowBtn : styles.primaryBtn,
                          pressed && !togglingFollow && styles.btnPressed,
                          togglingFollow && { opacity: 0.65 },
                        ]}
                        onPress={handleToggleFollowGerai}
                        disabled={togglingFollow}
                      >
                        {togglingFollow ? (
                          <ActivityIndicator size="small" color="#111111" />
                        ) : (
                          <Ionicons
                            name={isFollowing ? "notifications-off-outline" : "notifications-outline"}
                            size={15}
                            color="#111111"
                          />
                        )}
                        <Text style={styles.btnText}>
                          {isFollowing ? "BERHENTI IKUTI" : "IKUTI GERAI"}
                        </Text>
                      </Pressable>
                    </View>
                  </View>

                  {isFollowing && (
                    <View style={styles.quickTestRow}>
                      <Pressable
                        style={styles.quickTestBtn}
                        onPress={() => handleQuickStatusNotifPreview("buka")}
                      >
                        <Ionicons name="sunny-outline" size={13} color="#166534" />
                        <Text style={styles.quickTestText}>TES NOTIF BUKA (5 DTK)</Text>
                      </Pressable>

                      <Pressable
                        style={styles.quickTestBtn}
                        onPress={() => handleQuickStatusNotifPreview("tutup")}
                      >
                        <Ionicons name="moon-outline" size={13} color="#991B1B" />
                        <Text style={styles.quickTestText}>TES NOTIF TUTUP (5 DTK)</Text>
                      </Pressable>
                    </View>
                  )}
                </View>

              {/* 3-Column Metrics Strip */}
              <View style={styles.statsStrip}>
                <View style={[styles.statCell, styles.statCellBorder]}>
                  <Text style={styles.statValue}>{gerai.skorTotal}/100</Text>
                  <Text style={styles.statLabel}>SKOR AUDIT</Text>
                </View>
                <View style={[styles.statCell, styles.statCellBorder]}>
                  <Text style={styles.statValue}>★ {rataRataRating}</Text>
                  <Text style={styles.statLabel}>{ulasanList.length} ULASAN</Text>
                </View>
                <View style={styles.statCell}>
                  <Text style={styles.statValue}>
                    {totalMenuCount.toLocaleString("id-ID")}
                  </Text>
                  <Text style={styles.statLabel}>MENU TERDAFTAR</Text>
                </View>
              </View>
            </View>
          </View>

          {/* SECTION 2: KATALOG MENU & ULASAN (Matches PAPAN PERINGKAT Card in reference) */}
          <Text style={styles.sectionHeading}>KATALOG MENU & ULASAN</Text>
          <Text style={styles.sectionSubheading}>
            Telusuri daftar menu pilihan, baca ulasan pelanggan, atau lihat keseluruhan informasi gerai.
          </Text>

          <View style={styles.cardOuter}>
            <View style={styles.cardShadowBackdrop} />
            <View style={styles.card}>
              {/* Header + 3-Segment Switcher (MENU | ULASAN | SEMUA) */}
              <View style={styles.tableCardHeader}>
                <View>
                  <Text style={styles.tableCardTitle}>{activeHeaderTitle}</Text>
                  <Text style={styles.tableCardMeta}>
                    {gerai.namaUsaha} • ★ {rataRataRating} / 5.0 ({ulasanList.length} Ulasan)
                  </Text>
                </View>

                <View style={styles.segmentGroup}>
                  <Pressable
                    style={[
                      styles.segmentBtn,
                      styles.segmentBtnDivider,
                      activeTab === "menu" && styles.segmentBtnActive,
                    ]}
                    onPress={() => gantiTab("menu")}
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
                      activeTab === "ulasan" && styles.segmentBtnActive,
                    ]}
                    onPress={() => gantiTab("ulasan")}
                  >
                    <Text
                      style={[
                        styles.segmentBtnText,
                        activeTab === "ulasan" && styles.segmentBtnTextActive,
                      ]}
                    >
                      ULASAN
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.segmentBtn,
                      activeTab === "semua" && styles.segmentBtnActive,
                    ]}
                    onPress={() => gantiTab("semua")}
                  >
                    <Text
                      style={[
                        styles.segmentBtnText,
                        activeTab === "semua" && styles.segmentBtnTextActive,
                      ]}
                    >
                      SEMUA
                    </Text>
                  </Pressable>
                </View>
              </View>

              {/* MENU SECTION */}
              {(activeTab === "menu" || activeTab === "semua") && (
                <>
                  <MenuPaginationBar
                    variant="brutalist"
                    searchQuery={menuSearchQuery}
                    onChangeSearch={setMenuSearchQuery}
                    page={menuPage}
                    pageSize={menuPageSize}
                    totalCount={totalMenuCount}
                    totalPages={totalMenuPages}
                    loading={loadingMenus}
                    onPageChange={goToMenuPage}
                  />

                  <View style={styles.tableColHeader}>
                    <Text style={[styles.colHeaderText, styles.colIndex]}>#</Text>
                    <Text style={[styles.colHeaderText, styles.colName]}>NAMA MENU</Text>
                    {!isCompact && (
                      <Text style={[styles.colHeaderText, styles.colStatus]}>LABEL</Text>
                    )}
                    <View style={styles.colPrice}>
                      <Text style={styles.colHeaderText}>HARGA</Text>
                    </View>
                  </View>

                  {menuList.length === 0 ? (
                    <View style={styles.emptyBox}>
                      <Text style={styles.emptyText}>
                        {loadingMenus
                          ? "MEMUAT MENU..."
                          : menuSearchQuery
                            ? "TIDAK ADA MENU YANG COCOK DENGAN PENCARIAN ANDA."
                            : "BELUM ADA DATA MENU UNTUK GERAI INI."}
                      </Text>
                    </View>
                  ) : (
                    menuList.map((item, index) => {
                      const rowNum = menuPage * menuPageSize + index + 1;
                      const isLast = index === menuList.length - 1;
                      return (
                        <View
                          key={item.id}
                          style={[
                            styles.tableRow,
                            isLast && activeTab === "menu" && styles.tableRowLast,
                          ]}
                        >
                          <View style={styles.colIndex}>
                            <View style={styles.rankSquare}>
                              <Text style={styles.rankSquareText}>
                                {rowNum.toLocaleString("id-ID")}
                              </Text>
                            </View>
                          </View>

                          <View style={styles.colName}>
                            <Text style={styles.menuName}>{item.nama}</Text>
                            {item.deskripsi ? (
                              <Text style={styles.menuDesc} numberOfLines={2}>
                                {item.deskripsi}
                              </Text>
                            ) : null}
                          </View>

                          {!isCompact && (
                            <View style={styles.colStatus}>
                              {item.isFavorit ? (
                                <View style={styles.favoritBadge}>
                                  <Text style={styles.favoritText}>FAVORIT</Text>
                                </View>
                              ) : (
                                <View style={styles.regularBadge}>
                                  <Text style={styles.regularText}>REGULER</Text>
                                </View>
                              )}
                            </View>
                          )}

                          <View style={styles.colPrice}>
                            <Text style={styles.menuPrice}>{formatRupiah(item.harga)}</Text>
                          </View>
                        </View>
                      );
                    })
                  )}
                </>
              )}

              {/* ULASAN SECTION */}
              {(activeTab === "ulasan" || activeTab === "semua") && (
                <>
                  <View style={styles.tableColHeader}>
                    <Text style={[styles.colHeaderText, { flex: 1 }]}>
                      ULASAN PENGGUNA ({ulasanList.length}) • RATING ★ {rataRataRating} / 5.0
                    </Text>
                  </View>

                  <View style={styles.reviewSectionBody}>
                    {/* New Review Form */}
                    <View style={styles.reviewFormBox}>
                      <Text style={styles.reviewFormTitle}>TULIS ULASAN BARU</Text>
                      <View style={styles.starPickerRow}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Pressable key={star} onPress={() => setNewRating(star)} hitSlop={6}>
                            <Ionicons
                              name={star <= newRating ? "star" : "star-outline"}
                              size={20}
                              color="#111111"
                            />
                          </Pressable>
                        ))}
                        <Text style={styles.starCountLabel}>({newRating} / 5)</Text>
                      </View>

                      <TextInput
                        style={styles.reviewInput}
                        placeholder="Bagikan pengalaman rasa & kebersihan gerai..."
                        placeholderTextColor="#74787C"
                        value={newComment}
                        onChangeText={setNewComment}
                        multiline
                      />

                      <View style={styles.shadowBtnOuter}>
                        <View style={styles.shadowBtnBackdrop} />
                        <Pressable
                          style={({ pressed }) => [
                            styles.primaryBtn,
                            pressed && !submittingReview && styles.btnPressed,
                            submittingReview && { opacity: 0.65 },
                          ]}
                          onPress={handleKirimUlasan}
                          disabled={submittingReview}
                        >
                          {submittingReview ? (
                            <ActivityIndicator size="small" color="#111111" />
                          ) : (
                            <>
                              <Text style={styles.btnText}>KIRIM ULASAN</Text>
                              <Ionicons name="arrow-forward" size={14} color="#111111" />
                            </>
                          )}
                        </Pressable>
                      </View>
                    </View>

                    {/* Review List */}
                    {ulasanList.length === 0 ? (
                      <View style={styles.emptyBox}>
                        <Ionicons name="chatbubbles-outline" size={32} color="#74787C" />
                        <Text style={styles.emptyText}>BELUM ADA ULASAN UNTUK GERAI INI.</Text>
                      </View>
                    ) : (
                      ulasanList.map((rev) => (
                          <View key={rev.id} style={styles.reviewCardItem}>
                            <View style={styles.reviewHeader}>
                              <View style={styles.reviewerAvatar}>
                                <Text style={styles.reviewerAvatarText}>
                                  {rev.namaPengulas.charAt(0).toUpperCase()}
                                </Text>
                              </View>
                              <View style={{ flex: 1 }}>
                                <Text style={styles.reviewerName}>{rev.namaPengulas}</Text>
                                <View style={styles.reviewMetaRow}>
                                  {renderStars(rev.ratingBintang)}
                                  <Text style={styles.reviewDate}>• {rev.tanggalUlasan}</Text>
                                </View>
                              </View>
                            </View>

                            <Text style={styles.reviewContent}>{rev.isiUlasan}</Text>

                            {rev.threadBalasan && rev.threadBalasan.length > 0 && (
                              <View style={styles.replyBox}>
                                {rev.threadBalasan.map((reply) => (
                                  <View key={reply.id} style={styles.replyItem}>
                                    <View style={styles.replyHeader}>
                                      <Ionicons name="storefront" size={12} color="#111111" />
                                      <Text style={styles.replySender}>{reply.pengirimNama}</Text>
                                    </View>
                                    <Text style={styles.replyText}>{reply.teksPesan}</Text>
                                    <Text style={styles.replyTime}>{reply.waktuKirim}</Text>
                                  </View>
                                ))}
                              </View>
                            )}
                          </View>
                      ))
                    )}
                  </View>
                </>
              )}
            </View>
          </View>
        </ScrollView>
      )}

      <PushNotificationModal
        visible={notifModalOpen}
        onClose={() => setNotifModalOpen(false)}
      />
    </SafeAreaView>
  );
}
