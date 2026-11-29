import { Platform, StyleSheet } from "react-native";

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#E4E6E8",
  },

  // Top Neobrutalist Navbar
  navbar: {
    backgroundColor: "#F4F4F4",
    borderBottomWidth: 2,
    borderBottomColor: "#111111",
    width: "100%",
    zIndex: 20,
  },
  navbarInner: {
    width: "100%",
    maxWidth: 1020,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  navLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  navBrandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  navLogo: {
    width: 30,
    height: 30,
  },
  navBrandText: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  navBadge: {
    backgroundColor: "#ECEEEF",
    borderWidth: 1.5,
    borderColor: "#111111",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  navBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "700",
    color: "#74787C",
    letterSpacing: 0.6,
  },

  // Hard Shadow Button
  shadowBtnOuter: {
    position: "relative",
    paddingRight: 3,
    paddingBottom: 3,
  },
  shadowBtnBackdrop: {
    position: "absolute",
    top: 3,
    left: 3,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  navBackBtn: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 12,
    paddingVertical: 7,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  navBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "800",
    color: "#111111",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  btnPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },

  // Main Centered Container
  scrollContent: {
    width: "100%",
    maxWidth: 1020,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 56,
  },

  // Section Headings (mirrors INSTRUKTUR & PAPAN PERINGKAT PEMBELAJAR)
  sectionHeading: {
    fontSize: 22,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  sectionSubheading: {
    fontSize: 13.5,
    color: "#74787C",
    marginBottom: 16,
    lineHeight: 19,
  },

  // Hard Shadow Card Wrapper
  cardOuter: {
    position: "relative",
    paddingRight: 5,
    paddingBottom: 5,
    marginBottom: 32,
  },
  cardShadowBackdrop: {
    position: "absolute",
    top: 5,
    left: 5,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  card: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    borderRadius: 0,
    overflow: "hidden",
  },

  // Section 1: App Identity Card (matches INSTRUKTUR card)
  appCardBody: {
    flexDirection: "row",
    alignItems: "center",
    padding: 22,
    gap: 18,
  },
  appCardBodyCompact: {
    flexDirection: "column",
    alignItems: "flex-start",
    padding: 18,
    gap: 14,
  },
  appLogoWrap: {
    width: 68,
    height: 68,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
  },
  appLogoImg: {
    width: 68,
    height: 68,
  },
  appInfoCol: {
    flex: 1,
    width: "100%",
  },
  appTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
  },
  appTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  versionBadge: {
    backgroundColor: "#52B79B",
    borderWidth: 1.5,
    borderColor: "#111111",
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  versionBadgeText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: "800",
    color: "#111111",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  appSubtitleLine: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#74787C",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  appDesc: {
    fontSize: 13,
    color: "#4B4F53",
    lineHeight: 19,
  },

  // Section 2: Segmented Table Card (matches PAPAN PERINGKAT PEMBELAJAR)
  tableCardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#F4F4F4",
  },
  tableCardTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  tableCardMeta: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    color: "#74787C",
    marginTop: 3,
  },

  // Segmented 3-Tab Switcher (TIM | TEKNOLOGI | MODUL)
  segmentGroup: {
    flexDirection: "row",
    borderWidth: 2,
    borderColor: "#111111",
    backgroundColor: "#F4F4F4",
  },
  segmentBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: "#F4F4F4",
  },
  segmentBtnDivider: {
    borderRightWidth: 2,
    borderRightColor: "#111111",
  },
  segmentBtnActive: {
    backgroundColor: "#52B79B",
  },
  segmentBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "800",
    color: "#74787C",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  segmentBtnTextActive: {
    color: "#111111",
  },

  // Table Column Header Strip
  tableColHeader: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E4E6E8",
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  colHeaderText: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "800",
    color: "#74787C",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  colIndex: {
    width: 48,
  },
  colName: {
    flex: 1.2,
    paddingRight: 10,
  },
  colRole: {
    flex: 1.5,
    paddingRight: 10,
  },
  colMeta: {
    width: 170,
    alignItems: "flex-end",
  },

  // Table Row
  tableRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1.5,
    borderBottomColor: "#D1D5DB",
    backgroundColor: "#F4F4F4",
  },
  tableRowLast: {
    borderBottomWidth: 0,
  },
  rankSquare: {
    width: 28,
    height: 28,
    backgroundColor: "#52B79B",
    borderWidth: 1.5,
    borderColor: "#111111",
    alignItems: "center",
    justifyContent: "center",
  },
  rankSquareText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: "900",
    color: "#111111",
  },
  rowNameText: {
    fontSize: 13.5,
    fontWeight: "800",
    color: "#111111",
  },
  rowSubMobile: {
    fontSize: 11.5,
    color: "#74787C",
    marginTop: 2,
  },
  rowRoleText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#4B4F53",
  },
  rowMetaText: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    fontWeight: "700",
    color: "#74787C",
  },

  // Bottom Back CTA Button
  ctaOuter: {
    position: "relative",
    paddingRight: 4,
    paddingBottom: 4,
  },
  ctaShadow: {
    position: "absolute",
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  backBtn: {
    flexDirection: "row",
    backgroundColor: "#52B79B",
    borderWidth: 2,
    borderColor: "#111111",
    paddingVertical: 14,
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  backBtnText: {
    fontFamily: MONO_FONT,
    color: "#111111",
    fontWeight: "900",
    fontSize: 12.5,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
