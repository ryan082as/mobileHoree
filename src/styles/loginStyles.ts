import { Platform, StyleSheet } from "react-native";

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#E4E6E8",
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 28,
  },
  cardWrapper: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    paddingRight: 7,
    paddingBottom: 7,
  },
  cardShadowContainer: {
    position: "relative",
    width: "100%",
  },
  cardShadowBackdrop: {
    position: "absolute",
    top: 7,
    left: 7,
    right: -7,
    bottom: -7,
    backgroundColor: "#111111",
  },
  mainCard: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    borderRadius: 0,
    overflow: "hidden",
  },

  // Top Header Section
  headerSection: {
    alignItems: "center",
    paddingTop: 28,
    paddingBottom: 24,
    paddingHorizontal: 24,
    backgroundColor: "#F4F4F4",
  },
  logoCircle: {
    width: 68,
    height: 68,
    backgroundColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  logoImage: {
    width: 68,
    height: 68,
  },
  brandTitle: {
    color: "#111111",
    fontSize: 28,
    fontWeight: "900",
    letterSpacing: 1.5,
    textAlign: "center",
    textTransform: "uppercase",
    marginBottom: 10,
  },
  brandSubtitle: {
    color: "#74787C",
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 20,
    maxWidth: 320,
  },

  // Split 01 / 02 Tab Bar
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 2,
    borderBottomWidth: 2,
    borderColor: "#111111",
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  tabItemLeft: {
    borderRightWidth: 2,
    borderRightColor: "#111111",
  },
  tabActive: {
    backgroundColor: "#52B79B",
  },
  tabInactive: {
    backgroundColor: "#74787C",
  },
  tabText: {
    fontFamily: MONO_FONT,
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1.3,
    textTransform: "uppercase",
  },
  tabTextActive: {
    color: "#111111",
  },
  tabTextInactive: {
    color: "#F4F4F4",
  },

  // Form Body
  formBody: {
    paddingHorizontal: 24,
    paddingTop: 26,
    paddingBottom: 26,
    backgroundColor: "#F4F4F4",
  },
  feedbackBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderRadius: 0,
    borderWidth: 2,
    marginBottom: 18,
    gap: 8,
  },
  errorBox: {
    backgroundColor: "#FEE2E2",
    borderColor: "#DC2626",
  },
  successBox: {
    backgroundColor: "#E3F4EE",
    borderColor: "#52B79B",
  },
  feedbackText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: "700",
    lineHeight: 18,
  },
  errorText: {
    color: "#991B1B",
  },
  successText: {
    color: "#1E5647",
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
    color: "#111111",
    textTransform: "uppercase",
    marginBottom: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    borderRadius: 0,
    paddingHorizontal: 14,
    marginBottom: 18,
    gap: 8,
    height: 50,
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: "#111111",
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 4,
  },

  // Submit Button with Hard Neo-Brutalist Shadow
  submitBtnOuter: {
    position: "relative",
    marginTop: 4,
    marginBottom: 20,
    paddingRight: 4,
    paddingBottom: 4,
  },
  submitBtnShadow: {
    position: "absolute",
    top: 4,
    left: 4,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  submitBtn: {
    backgroundColor: "#52B79B",
    borderWidth: 2,
    borderColor: "#111111",
    borderRadius: 0,
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  submitBtnPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitBtnText: {
    color: "#111111",
    fontSize: 13.5,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

  // Notice Info Box
  noticeBox: {
    backgroundColor: "#ECEEEF",
    borderRadius: 0,
    borderWidth: 1.5,
    borderColor: "#74787C",
    padding: 12,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  noticeText: {
    flex: 1,
    fontSize: 11.5,
    color: "#74787C",
    lineHeight: 17,
  },
  noticeTextBold: {
    fontWeight: "800",
    color: "#111111",
  },
  noticeLink: {
    fontWeight: "800",
    color: "#1E5647",
    textDecorationLine: "underline",
    ...Platform.select({
      web: { cursor: "pointer" } as any,
      default: {},
    }),
  },
});
