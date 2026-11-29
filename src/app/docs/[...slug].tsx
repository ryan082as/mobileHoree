import React from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { DATA_REGULASI } from "@/constants/regulasi";
import { styles } from "@/styles/docsStyles";

type SopKey = "halal" | "pirt" | "higiene";

const SOP_TABS: { key: SopKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: "halal", label: "HALAL", icon: "ribbon" },
  { key: "pirt", label: "P-IRT", icon: "document-text" },
  { key: "higiene", label: "HIGIENE", icon: "shield-checkmark" },
];

export default function CatchAllDocsScreen() {
  const { slug } = useLocalSearchParams<{ slug: string | string[] }>();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const currentSlug = Array.isArray(slug) ? slug.join("/") : slug || "halal";
  const rawKey = Array.isArray(slug) ? slug[slug.length - 1] : slug || "halal";
  const activeKey: SopKey =
    rawKey === "pirt" || rawKey === "bpom"
      ? "pirt"
      : rawKey === "higiene"
      ? "higiene"
      : "halal";
  const panduan = DATA_REGULASI[activeKey] || DATA_REGULASI["halal"];
  const activeTabInfo = SOP_TABS.find((t) => t.key === activeKey) || SOP_TABS[0];

  const handleSelectSop = (nextKey: SopKey) => {
    router.replace(`/docs/${nextKey}` as any);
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
                <Text style={styles.navBrandText}>PANDUAN REGULASI & SOP</Text>
              </View>
            )}
          </View>

          {!isCompact && (
            <View style={styles.navSlugBadge}>
              <Text style={styles.navSlugText}>/docs/{currentSlug}</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION 1: RINGKASAN REGULASI (Matches INSTRUKTUR Card in reference) */}
        <Text style={styles.sectionHeading}>RINGKASAN REGULASI</Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            <View
              style={[
                styles.summaryBody,
                isCompact && styles.summaryBodyCompact,
              ]}
            >
              <View style={styles.iconCircle}>
                <Ionicons name={activeTabInfo.icon} size={30} color="#111111" />
              </View>

              <View style={styles.summaryInfoCol}>
                <View style={styles.summaryTitleRow}>
                  <Text style={styles.summaryTitle}>{panduan.judul}</Text>
                  <View style={styles.kategoriBadge}>
                    <Text style={styles.kategoriBadgeText}>{panduan.kategori}</Text>
                  </View>
                </View>

                <Text style={styles.summaryMetaLine}>
                  DOKUMEN SOP: {panduan.slug.toUpperCase()} • STANDAR ASESMEN PETARASA UMKM
                </Text>

                <Text style={styles.summaryDesc}>{panduan.ringkasan}</Text>
              </View>
            </View>
          </View>
        </View>

        {/* SECTION 2: POIN STANDAR SOP (Matches PAPAN PERINGKAT PEMBELAJAR Card in reference) */}
        <Text style={styles.sectionHeading}>POIN STANDAR SOP ASESMEN</Text>
        <Text style={styles.sectionSubheading}>
          Daftar indikator wajib yang menjadi dasar penilaian kelayakan dan higiene gerai UMKM.
        </Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            {/* Card Header + 3-Segment Switcher (HALAL | P-IRT | HIGIENE) */}
            <View style={styles.tableCardHeader}>
              <View>
                <Text style={styles.tableCardTitle}>{panduan.judul}</Text>
                <Text style={styles.tableCardMeta}>
                  {panduan.isiLengkap.length} POIN STANDAR • KATEGORI: {panduan.kategori.toUpperCase()}
                </Text>
              </View>

              <View style={styles.segmentGroup}>
                {SOP_TABS.map((tab, idx) => {
                  const isActive = tab.key === activeKey;
                  const isLastTab = idx === SOP_TABS.length - 1;
                  return (
                    <Pressable
                      key={tab.key}
                      style={[
                        styles.segmentBtn,
                        !isLastTab && styles.segmentBtnDivider,
                        isActive && styles.segmentBtnActive,
                      ]}
                      onPress={() => handleSelectSop(tab.key)}
                    >
                      <Text
                        style={[
                          styles.segmentBtnText,
                          isActive && styles.segmentBtnTextActive,
                        ]}
                      >
                        {tab.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Table Column Header Strip */}
            <View style={styles.tableColHeader}>
              <Text style={[styles.colHeaderText, styles.colIndex]}>#</Text>
              <Text style={[styles.colHeaderText, styles.colCriteria]}>
                KRITERIA & STANDAR ASESMEN
              </Text>
              {!isCompact && (
                <View style={styles.colStatus}>
                  <Text style={styles.colHeaderText}>STATUS</Text>
                </View>
              )}
            </View>

            {/* Table Rows */}
            {panduan.isiLengkap.map((poin, idx) => {
              const isLast = idx === panduan.isiLengkap.length - 1;
              const cleanText = poin.replace(/^\d+\.\s*/, "");
              return (
                <View
                  key={idx}
                  style={[styles.tableRow, isLast && styles.tableRowLast]}
                >
                  <View style={styles.colIndex}>
                    <View style={styles.rankSquare}>
                      <Text style={styles.rankSquareText}>{idx + 1}</Text>
                    </View>
                  </View>

                  <View style={styles.colCriteria}>
                    <Text style={styles.poinText}>{cleanText}</Text>
                  </View>

                  {!isCompact && (
                    <View style={styles.colStatus}>
                      <View style={styles.statusPill}>
                        <Text style={styles.statusPillText}>WAJIB</Text>
                      </View>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Bottom CTA Button */}
        <View style={styles.ctaOuter}>
          <View style={styles.ctaShadow} />
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          >
            <Ionicons name="arrow-back" size={16} color="#111111" />
            <Text style={styles.backBtnText}>KEMBALI KE BERANDA</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
