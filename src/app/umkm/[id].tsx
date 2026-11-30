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
  deleteUlasan,
  getUMKMById,
  getUlasanByGeraiId,
  replyToUlasan,
} from "@/services/umkmService";
import { useAuth } from "@/context/AuthContext";
import { EditTokoModal } from "@/components/EditTokoModal";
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

  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState<string>("");
  const [submittingReply, setSubmittingReply] = useState<boolean>(false);
  const [showEditModal, setShowEditModal] = useState<boolean>(false);

  const activeTab = tab || "menu";
  const isStoreOwner = Boolean(user?.id && gerai?.userId === user.id && !gerai?.isSeed);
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

    Promise.all([getUMKMById(id), getUlasanByGeraiId(id)])
      .then(([place, reviews]) => {
        if (!isMounted) return;
        setGerai(place);
        setUlasanList(reviews);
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
  }, [id]);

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

  const handleHapusUlasan = async (reviewId: string, reviewerName: string) => {
    if (!isStoreOwner) return;

    const executeDelete = async () => {
      const previous = ulasanList;
      setUlasanList((prev) => prev.filter((item) => item.id !== reviewId));
      try {
        await deleteUlasan(reviewId);
      } catch (err: any) {
        setUlasanList(previous);
        Alert.alert("Gagal Menghapus", err?.message || "Tidak memiliki izin menghapus ulasan ini.");
      }
    };

    if (Platform.OS === "web") {
      if (typeof window === "undefined" || window.confirm(`Hapus ulasan dari "${reviewerName}"?`)) {
        executeDelete();
      }
      return;
    }

    Alert.alert("Hapus Ulasan", `Yakin ingin menghapus ulasan dari "${reviewerName}"?`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: executeDelete },
    ]);
  };

  const handleKirimBalasan = async (reviewId: string) => {
    if (!gerai || !user || !isStoreOwner) return;
    const cleanReply = replyText.trim();
    if (!cleanReply) {
      if (Platform.OS !== "web") {
        Alert.alert("Perhatian", "Tuliskan isi balasan ulasan Anda terlebih dahulu.");
      }
      return;
    }

    setSubmittingReply(true);
    try {
      const updatedReview = await replyToUlasan({
        reviewId,
        pengirimEmail: user.email || "owner@petarasa.id",
        pengirimNama: gerai.namaUsaha,
        teksPesan: cleanReply,
      });

      setUlasanList((prev) =>
        prev.map((item) => (item.id === reviewId ? updatedReview : item))
      );
      setReplyText("");
      setReplyingToId(null);
    } catch (err: any) {
      Alert.alert("Gagal Membalas", err?.message || "Tidak dapat mengirim balasan ulasan.");
    } finally {
      setSubmittingReply(false);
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
            <View style={styles.navRight}>
              <View style={styles.navScoreBadge}>
                <Text style={styles.navScoreText}>★ {gerai.skorTotal} / 100</Text>
              </View>
            </View>
          )}
        </View>
      </View>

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
              <View style={!isCompact ? styles.heroRowDesktop : undefined}>
                {/* Store Banner Photo */}
                <View style={[styles.bannerBox, !isCompact && styles.bannerBoxDesktop]}>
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
                <View
                  style={[
                    styles.profileBody,
                    !isCompact && styles.profileBodyDesktop,
                    isCompact && styles.profileBodyCompact,
                  ]}
                >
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
                  </View>
                </View>
              </View>

              {isStoreOwner && (
                <View style={styles.ownerBar}>
                  <Text style={styles.ownerBarText}>
                    GERAI INI TERHUBUNG KE AKUN ANDA
                  </Text>
                  <View style={styles.shadowBtnOuter}>
                    <View style={styles.shadowBtnBackdrop} />
                    <Pressable
                      style={({ pressed }) => [styles.primaryBtn, pressed && styles.btnPressed]}
                      onPress={() => setShowEditModal(true)}
                    >
                      <Ionicons name="create-outline" size={14} color="#111111" />
                      <Text style={styles.btnText}>EDIT INFO TOKO</Text>
                    </Pressable>
                  </View>
                </View>
              )}

              {/* Rating Strip */}
              <View style={styles.statsStrip}>
                <View style={styles.statCell}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4, marginBottom: 4 }}>
                    {[1, 2, 3, 4, 5].map((idx) => {
                      const numericRating = Number(rataRataRating) || 0;
                      const iconName =
                        numericRating >= idx
                          ? "star"
                          : numericRating >= idx - 0.5
                          ? "star-half"
                          : "star-outline";
                      return (
                        <Ionicons
                          key={idx}
                          name={iconName}
                          size={18}
                          color="#F59E0B"
                        />
                      );
                    })}
                    <Text style={[styles.statValue, { marginLeft: 6 }]}>
                      {rataRataRating} / 5.0
                    </Text>
                  </View>
                  <Text style={styles.statLabel}>
                    RATING PELANGGAN • {ulasanList.length} ULASAN
                  </Text>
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
                      const cleanNama = item.nama.replace(/\s*#\d+$/g, "");
                      const cleanDeskripsi = item.deskripsi
                        ? item.deskripsi.replace(/\s*\(Varian menu #\d+\)/g, "")
                        : "";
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
                              <Text style={styles.rankSquareText}>{rowNum}</Text>
                            </View>
                          </View>

                          <View style={styles.colName}>
                            <Text style={styles.menuName}>{cleanNama}</Text>
                            {cleanDeskripsi ? (
                              <Text style={styles.menuDesc} numberOfLines={2}>
                                {cleanDeskripsi}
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
                    {isStoreOwner && (
                      <View style={styles.ownerNotice}>
                        <Ionicons name="storefront" size={16} color="#1E5647" />
                        <Text style={styles.ownerNoticeText}>
                          Mode Pemilik UMKM: Anda dapat membalas dan menghapus ulasan pada gerai ini.
                        </Text>
                      </View>
                    )}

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
                      ulasanList.map((rev) => {
                        const isReplyingHere = isStoreOwner && replyingToId === rev.id;
                        return (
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
                              {isStoreOwner && (
                                <View style={styles.ownerActionsRow}>
                                  <Pressable
                                    style={styles.replyTriggerBtn}
                                    onPress={() => {
                                      if (isReplyingHere) {
                                        setReplyingToId(null);
                                        setReplyText("");
                                      } else {
                                        setReplyingToId(rev.id);
                                        setReplyText("");
                                      }
                                    }}
                                  >
                                    <Ionicons
                                      name="chatbubble-ellipses-outline"
                                      size={13}
                                      color="#111111"
                                    />
                                    <Text style={styles.replyTriggerText}>BALAS</Text>
                                  </Pressable>
                                  <Pressable
                                    style={styles.deleteReviewBtn}
                                    onPress={() => handleHapusUlasan(rev.id, rev.namaPengulas)}
                                  >
                                    <Ionicons name="trash-outline" size={14} color="#991B1B" />
                                  </Pressable>
                                </View>
                              )}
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

                            {isReplyingHere && (
                              <View style={styles.inlineReplyForm}>
                                <Text style={styles.inlineReplyLabel}>
                                  BALAS SEBAGAI {gerai.namaUsaha}
                                </Text>
                                <TextInput
                                  style={styles.inlineReplyInput}
                                  placeholder="Tulis balasan resmi pemilik gerai..."
                                  placeholderTextColor="#74787C"
                                  value={replyText}
                                  onChangeText={setReplyText}
                                  multiline
                                />
                                <View style={styles.inlineReplyActions}>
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
                                    onPress={() => handleKirimBalasan(rev.id)}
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
                      })
                    )}
                  </View>
                </>
              )}
            </View>
          </View>

          <EditTokoModal
            store={showEditModal && isStoreOwner ? gerai : null}
            userId={user?.id || ""}
            onClose={() => setShowEditModal(false)}
            onUpdated={(updated) => setGerai(updated)}
          />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
