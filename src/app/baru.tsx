import {
    PickedStorePhoto,
    compressImageToDataUri,
} from "@/utils/storePhotoPicker";
import { Ionicons } from "@expo/vector-icons";
import { CameraType, CameraView, useCameraPermissions } from "expo-camera";
import { useRef, useState } from "react";
import {
    ActivityIndicator,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

interface CameraCaptureModalProps {
  visible: boolean;
  onClose: () => void;
  onCaptured: (photo: PickedStorePhoto) => void;
}

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

export function CameraCaptureModal({
  visible,
  onClose,
  onCaptured,
}: CameraCaptureModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<CameraType>("back");
  const [flashOn, setFlashOn] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const cameraRef = useRef<CameraView | null>(null);

  const handleClose = () => {
    setCameraError(null);
    onClose();
  };

  const handleRequestPermission = async () => {
    const res = await requestPermission();
    if (!res.granted) {
      setCameraError(
        "Izin kamera ditolak. Aktifkan izin kamera pada perangkat/browser Anda.",
      );
    } else {
      setCameraError(null);
    }
  };

  const handleFlipCamera = () => {
    setFacing((prev) => (prev === "back" ? "front" : "back"));
  };

  const handleToggleFlash = () => {
    setFlashOn((prev) => !prev);
  };

  const handleTakePicture = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    setCameraError(null);

    try {
      const result = await cameraRef.current.takePictureAsync({
        quality: 0.72,
        base64: true,
        skipProcessing: false,
      });

      if (!result?.uri) {
        throw new Error("Kamera tidak mengembalikan hasil foto.");
      }

      const processed = await compressImageToDataUri(
        result.uri,
        result.base64,
        "image/jpeg",
      );

      onCaptured({
        dataUri: processed.dataUri,
        source: "kamera",
        fileName: `kamera-gerai-${Date.now()}.jpg`,
        width: processed.width ?? result.width,
        height: processed.height ?? result.height,
        sizeBytes: processed.sizeBytes,
      });
      onClose();
    } catch (err: any) {
      setCameraError(
        err?.message ||
          "Gagal mengambil foto dari kamera. Pastikan kamera aktif.",
      );
    } finally {
      setCapturing(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View style={styles.modalOuter}>
          <View style={styles.modalShadow} />
          <View style={styles.modalCard}>
            <View style={styles.header}>
              <View style={styles.headerLeft}>
                <Ionicons name="camera" size={18} color="#111111" />
                <Text style={styles.headerTitle}>KAMERA FOTO WARUNG</Text>
              </View>
              <Pressable style={styles.closeBtn} onPress={handleClose}>
                <Ionicons name="close" size={16} color="#111111" />
                <Text style={styles.closeBtnText}>TUTUP</Text>
              </Pressable>
            </View>

            {!permission ? (
              <View style={styles.stateBox}>
                <ActivityIndicator size="large" color="#52B79B" />
                <Text style={styles.stateTitle}>MEMERIKSA IZIN KAMERA...</Text>
              </View>
            ) : !permission.granted ? (
              <View style={styles.stateBox}>
                <Ionicons name="camera-outline" size={44} color="#111111" />
                <Text style={styles.stateTitle}>IZIN KAMERA DIPERLUKAN</Text>
                <Text style={styles.stateSubtitle}>
                  Izinkan akses kamera perangkat agar Anda dapat memotret
                  tampilan warung atau restoran secara langsung.
                </Text>
                {cameraError ? (
                  <Text style={styles.errorText}>{cameraError}</Text>
                ) : null}
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={styles.primaryBtn}
                    onPress={handleRequestPermission}
                  >
                    <Ionicons
                      name="checkmark-circle-outline"
                      size={16}
                      color="#111111"
                    />
                    <Text style={styles.btnText}>IZINKAN KAMERA</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <View>
                <View style={styles.cameraFrame}>
                  <CameraView
                    ref={cameraRef}
                    style={styles.cameraView}
                    facing={facing}
                    enableTorch={flashOn}
                    onMountError={(e) => {
                      setCameraError(
                        e?.message ||
                          "Kamera tidak tersedia di perangkat/browser ini. Gunakan Galeri atau File Manager.",
                      );
                    }}
                  />
                  <View style={styles.cameraModeBadge}>
                    <Text style={styles.cameraModeText}>
                      {facing === "back" ? "KAMERA BELAKANG" : "KAMERA DEPAN"}
                    </Text>
                  </View>
                </View>

                {cameraError ? (
                  <View style={styles.errorBanner}>
                    <Ionicons name="alert-circle" size={15} color="#991B1B" />
                    <Text style={styles.errorBannerText}>{cameraError}</Text>
                  </View>
                ) : null}

                <View style={styles.controlsRow}>
                  <Pressable
                    style={styles.controlBtn}
                    onPress={handleFlipCamera}
                  >
                    <Ionicons
                      name="camera-reverse-outline"
                      size={18}
                      color="#111111"
                    />
                    <Text style={styles.controlBtnText}>PUTAR</Text>
                  </Pressable>

                  <View style={styles.shadowBtnOuter}>
                    <View style={styles.shadowBtnBackdrop} />
                    <Pressable
                      style={[
                        styles.shutterBtn,
                        capturing && { opacity: 0.65 },
                      ]}
                      onPress={handleTakePicture}
                      disabled={capturing}
                    >
                      {capturing ? (
                        <ActivityIndicator size="small" color="#111111" />
                      ) : (
                        <Ionicons name="camera" size={18} color="#111111" />
                      )}
                      <Text style={styles.shutterBtnText}>
                        {capturing ? "MEMOTRET..." : "AMBIL FOTO"}
                      </Text>
                    </Pressable>
                  </View>

                  <Pressable
                    style={[
                      styles.controlBtn,
                      flashOn && styles.controlBtnActive,
                    ]}
                    onPress={handleToggleFlash}
                  >
                    <Ionicons
                      name={flashOn ? "flash" : "flash-off-outline"}
                      size={18}
                      color="#111111"
                    />
                    <Text style={styles.controlBtnText}>
                      {flashOn ? "FLASH ON" : "FLASH"}
                    </Text>
                  </Pressable>
                </View>
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(17, 17, 17, 0.82)",
    justifyContent: "center",
    padding: 18,
  },
  modalOuter: {
    width: "100%",
    maxWidth: 480,
    alignSelf: "center",
    position: "relative",
    paddingRight: 6,
    paddingBottom: 6,
  },
  modalShadow: {
    position: "absolute",
    top: 6,
    left: 6,
    right: 0,
    bottom: 0,
    backgroundColor: "#111111",
  },
  modalCard: {
    backgroundColor: "#F4F4F4",
    borderWidth: 2,
    borderColor: "#111111",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    gap: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.7,
  },
  closeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ECEEEF",
    borderWidth: 1.5,
    borderColor: "#111111",
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  closeBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 10.5,
    fontWeight: "800",
    color: "#111111",
  },
  cameraFrame: {
    width: "100%",
    aspectRatio: 4 / 3,
    backgroundColor: "#111111",
    borderWidth: 2,
    borderColor: "#111111",
    overflow: "hidden",
    position: "relative",
  },
  cameraView: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  cameraModeBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(17, 17, 17, 0.78)",
    borderWidth: 1.5,
    borderColor: "#52B79B",
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cameraModeText: {
    fontFamily: MONO_FONT,
    fontSize: 10,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.6,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    marginTop: 14,
  },
  controlBtn: {
    backgroundColor: "#ECEEEF",
    borderWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 10,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 74,
    gap: 3,
  },
  controlBtnActive: {
    backgroundColor: "#FEF08A",
  },
  controlBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 9.5,
    fontWeight: "800",
    color: "#111111",
  },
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
  shutterBtn: {
    backgroundColor: "#52B79B",
    borderWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 18,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  shutterBtnText: {
    fontFamily: MONO_FONT,
    fontSize: 11.5,
    fontWeight: "900",
    color: "#111111",
    letterSpacing: 0.7,
  },
  primaryBtn: {
    backgroundColor: "#52B79B",
    borderWidth: 2,
    borderColor: "#111111",
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  btnText: {
    fontFamily: MONO_FONT,
    fontSize: 11,
    fontWeight: "800",
    color: "#111111",
  },
  stateBox: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: "center",
    gap: 10,
  },
  stateTitle: {
    fontSize: 14,
    fontWeight: "900",
    color: "#111111",
    textAlign: "center",
  },
  stateSubtitle: {
    fontSize: 12.5,
    color: "#555B60",
    textAlign: "center",
    lineHeight: 18,
  },
  errorText: {
    fontSize: 12,
    color: "#991B1B",
    textAlign: "center",
    fontWeight: "700",
  },
  errorBanner: {
    marginTop: 10,
    backgroundColor: "#FEE2E2",
    borderWidth: 1.5,
    borderColor: "#DC2626",
    padding: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 11.5,
    color: "#991B1B",
    fontWeight: "700",
  },
});
