import React, { useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { styles } from "@/styles/aboutStyles";

type AboutTab = "tim" | "teknologi" | "modul";

interface AboutRow {
  id: string;
  col1: string;
  col2: string;
  col3: string;
}

const TEAM_ROWS: AboutRow[] = [
  {
    id: "m1",
    col1: "Anggota 1",
    col2: "Frontend & UI/UX",
    col3: "NIM: 202410370110475",
  },
  {
    id: "m2",
    col1: "Anggota 2",
    col2: "Logic & State Management",
    col3: "NIM: 202410370110458",
  },
  {
    id: "m3",
    col1: "Anggota 3",
    col2: "Database & API Integration",
    col3: "NIM: 202410370110082",
  },
];

const TECH_ROWS: AboutRow[] = [
  {
    id: "t1",
    col1: "React Native + Expo",
    col2: "Cross-platform Android, iOS & Web",
    col3: "SDK 58 / TypeScript",
  },
  {
    id: "t2",
    col1: "Expo Router",
    col2: "File-based Routing, Dynamic & Catch-All Routes",
    col3: "Stack & Route Guard",
  },
  {
    id: "t3",
    col1: "Supabase Cloud",
    col2: "PostgreSQL Database, Auth JWT & Row Level Security",
    col3: "Real-time Backend",
  },
  {
    id: "t4",
    col1: "Expo SecureStore",
    col2: "Penyimpanan token terenkripsi berbasis hardware",
    col3: "Keychain / Keystore",
  },
];

const MODUL_ROWS: AboutRow[] = [
  {
    id: "r1",
    col1: "Modul 1",
    col2: "Sintaks TypeScript, Komponen UI & Styling Dasar",
    col3: "SELESAI",
  },
  {
    id: "r2",
    col1: "Modul 2",
    col2: "State, React Hooks & Navigasi Expo Router",
    col3: "SELESAI",
  },
  {
    id: "r3",
    col1: "Modul 3",
    col2: "Pemrograman Asynchronous & Integrasi API",
    col3: "SELESAI",
  },
  {
    id: "r4",
    col1: "Modul 4",
    col2: "Database Cloud Supabase, Auth JWT & RLS Guard",
    col3: "AKTIF",
  },
];

export default function AboutScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const isCompact = width < 640;

  const [activeTab, setActiveTab] = useState<AboutTab>("tim");

  const activeConfig =
    activeTab === "tim"
      ? {
          title: "TIM PENGEMBANG (KELOMPOK)",
          meta: "3 ANGGOTA • LABORATORIUM INFORMATIKA UMM",
          h1: "ANGGOTA",
          h2: "PERAN PENGEMBANGAN",
          h3: "NIM",
          rows: TEAM_ROWS,
        }
      : activeTab === "teknologi"
      ? {
          title: "ARSITEKTUR & TEKNOLOGI",
          meta: "STACK UTAMA APLIKASI PETARASA UMKM",
          h1: "TEKNOLOGI",
          h2: "FUNGSI UTAMA",
          h3: "KETERANGAN",
          rows: TECH_ROWS,
        }
      : {
          title: "ROADMAP MODUL PRAKTIKUM",
          meta: "PEMROGRAMAN MOBILE • UNIVERSITAS MUHAMMADIYAH MALANG",
          h1: "MODUL",
          h2: "CAKUPAN IMPLEMENTASI",
          h3: "STATUS",
          rows: MODUL_ROWS,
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
                <Text style={styles.navBrandText}>PROFIL TIM PENGEMBANG</Text>
              </View>
            )}
          </View>

          {!isCompact && (
            <View style={styles.navBadge}>
              <Text style={styles.navBadgeText}>LAB INFORMATIKA UMM</Text>
            </View>
          )}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* SECTION 1: TENTANG APLIKASI (Matches INSTRUKTUR Card in reference) */}
        <Text style={styles.sectionHeading}>TENTANG APLIKASI</Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            <View
              style={[
                styles.appCardBody,
                isCompact && styles.appCardBodyCompact,
              ]}
            >
              <View style={styles.appLogoWrap}>
                <Image
                  source={require("@/assets/images/petarasa-logo.png")}
                  style={styles.appLogoImg}
                  resizeMode="contain"
                />
              </View>

              <View style={styles.appInfoCol}>
                <View style={styles.appTitleRow}>
                  <Text style={styles.appTitle}>PETARASA UMKM</Text>
                  <View style={styles.versionBadge}>
                    <Text style={styles.versionBadgeText}>VERSI 2.0.0</Text>
                  </View>
                </View>

                <Text style={styles.appSubtitleLine}>
                  PRAKTIKUM PEMROGRAMAN MOBILE • UNIVERSITAS MUHAMMADIYAH MALANG
                </Text>

                <Text style={styles.appDesc}>
                  Petunjuk Pasti Kuliner Pilihan: Aplikasi Sistem Penilaian Kelayakan & Standar
                  Higiene Bisnis Kuliner UMKM di lingkungan sekitar Kampus UMM dan Malang Raya.
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* SECTION 2: TIM PENGEMBANG (Matches PAPAN PERINGKAT PEMBELAJAR Card in reference) */}
        <Text style={styles.sectionHeading}>TIM PENGEMBANG</Text>
        <Text style={styles.sectionSubheading}>
          Susunan anggota kelompok, stack teknologi, dan capaian modul proyek petaRasa UMKM.
        </Text>

        <View style={styles.cardOuter}>
          <View style={styles.cardShadowBackdrop} />
          <View style={styles.card}>
            {/* Card Header + 3-Segment Switcher */}
            <View style={styles.tableCardHeader}>
              <View>
                <Text style={styles.tableCardTitle}>{activeConfig.title}</Text>
                <Text style={styles.tableCardMeta}>{activeConfig.meta}</Text>
              </View>

              <View style={styles.segmentGroup}>
                <Pressable
                  style={[
                    styles.segmentBtn,
                    styles.segmentBtnDivider,
                    activeTab === "tim" && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTab("tim")}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      activeTab === "tim" && styles.segmentBtnTextActive,
                    ]}
                  >
                    TIM
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.segmentBtn,
                    styles.segmentBtnDivider,
                    activeTab === "teknologi" && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTab("teknologi")}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      activeTab === "teknologi" && styles.segmentBtnTextActive,
                    ]}
                  >
                    TEKNOLOGI
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.segmentBtn,
                    activeTab === "modul" && styles.segmentBtnActive,
                  ]}
                  onPress={() => setActiveTab("modul")}
                >
                  <Text
                    style={[
                      styles.segmentBtnText,
                      activeTab === "modul" && styles.segmentBtnTextActive,
                    ]}
                  >
                    MODUL
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* Table Column Header Strip */}
            <View style={styles.tableColHeader}>
              <Text style={[styles.colHeaderText, styles.colIndex]}>#</Text>
              <Text style={[styles.colHeaderText, styles.colName]}>{activeConfig.h1}</Text>
              {!isCompact && (
                <Text style={[styles.colHeaderText, styles.colRole]}>{activeConfig.h2}</Text>
              )}
              <View style={styles.colMeta}>
                <Text style={styles.colHeaderText}>{activeConfig.h3}</Text>
              </View>
            </View>

            {/* Table Rows */}
            {activeConfig.rows.map((row, idx) => {
              const isLast = idx === activeConfig.rows.length - 1;
              return (
                <View
                  key={row.id}
                  style={[styles.tableRow, isLast && styles.tableRowLast]}
                >
                  <View style={styles.colIndex}>
                    <View style={styles.rankSquare}>
                      <Text style={styles.rankSquareText}>{idx + 1}</Text>
                    </View>
                  </View>

                  <View style={styles.colName}>
                    <Text style={styles.rowNameText}>{row.col1}</Text>
                    {isCompact && (
                      <Text style={styles.rowSubMobile}>{row.col2}</Text>
                    )}
                  </View>

                  {!isCompact && (
                    <View style={styles.colRole}>
                      <Text style={styles.rowRoleText}>{row.col2}</Text>
                    </View>
                  )}

                  <View style={styles.colMeta}>
                    <Text style={styles.rowMetaText}>{row.col3}</Text>
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        {/* Bottom Back CTA Button */}
        <View style={styles.ctaOuter}>
          <View style={styles.ctaShadow} />
          <Pressable
            style={({ pressed }) => [styles.backBtn, pressed && styles.btnPressed]}
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          >
            <Ionicons name="arrow-back" size={16} color="#111111" />
            <Text style={styles.backBtnText}>KEMBALI KE DASHBOARD</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
