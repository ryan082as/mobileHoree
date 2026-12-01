import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { CameraCaptureModal } from "@/components/CameraCaptureModal";
import { updateUMKM } from "@/services/umkmService";
import { KategoriKuliner, UMKMKulinerData } from "@/types/umkm";
import {
  PickedStorePhoto,
  StorePhotoSource,
  formatPhotoSizeKB,
  pickStorePhotoFromFileManager,
  pickStorePhotoFromGallery,
} from "@/utils/storePhotoPicker";

const KATEGORI_PILIHAN: Exclude<KategoriKuliner, "Semua">[] = [
  "Makanan Berat",
  "Minuman & Kopi",
  "Snack & Oleh-oleh",
  "Frozen Food",
  "Bakery & Pastry",
  "Katering",
];

const MONO_FONT = Platform.select({
  ios: "Menlo",
  android: "monospace",
  default: "monospace",
});

interface EditTokoModalProps {
  store: UMKMKulinerData | null;
  userId: string;
  onClose: () => void;
  onUpdated: (updatedStore: UMKMKulinerData) => void;
}

/**
 * Reusable modal allowing a logged-in UMKM owner to edit only their own store profile fields
 * (including store photo from Camera, Gallery, or File Manager) while audit scores remain locked.
 */
export function EditTokoModal({ store, userId, onClose, onUpdated }: EditTokoModalProps) {
  const [namaUsaha, setNamaUsaha] = useState("");
  const [namaPemilik, setNamaPemilik] = useState("");
  const [kategori, setKategori] = useState<Exclude<KategoriKuliner, "Semua">>("Makanan Berat");
  const [lokasiKota, setLokasiKota] = useState("");
  const [tahunBerdiri, setTahunBerdiri] = useState("2020");
  const [jamBuka, setJamBuka] = useState("08:00");
  const [jamTutup, setJamTutup] = useState("21:00");
  const [pickedPhoto, setPickedPhoto] = useState<PickedStorePhoto | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [pickingSource, setPickingSource] = useState<StorePhotoSource | null>(null);
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!store) return;
    setNamaUsaha(store.namaUsaha);
    setNamaPemilik(store.namaPemilik);
    setKategori(store.kategori);
    setLokasiKota(store.lokasiKota);
    setTahunBerdiri(String(store.tahunBerdiri || 2020));
    setJamBuka(store.jamBuka || "08:00");
    setJamTutup(store.jamTutup || "21:00");
    setPickedPhoto(null);
    setCameraOpen(false);
    setPickingSource(null);
    setErrorText(null);
  }, [store]);

  const handleClose = () => {
    onClose();
  };

  const handlePickGallery = async () => {
    setErrorText(null);
    setPickingSource("galeri");
    try {
      const photo = await pickStorePhotoFromGallery();
      if (photo) {
        setPickedPhoto(photo);
      }
    } catch (err: any) {
      setErrorText(err?.message || "Gagal mengambil foto dari galeri.");
    } finally {
      setPickingSource(null);
    }
  };

  const handlePickFileManager = async () => {
    setErrorText(null);
    setPickingSource("file_manager");
    try {
      const photo = await pickStorePhotoFromFileManager();
      if (photo) {
        setPickedPhoto(photo);
      }
    } catch (err: any) {
      setErrorText(err?.message || "Gagal memilih foto dari file manager.");
    } finally {
      setPickingSource(null);
    }
  };

  const handleSave = async () => {
    if (!store || !userId) return;
    if (!namaUsaha.trim() || !namaPemilik.trim() || !lokasiKota.trim()) {
      setErrorText("Nama usaha, nama pemilik, dan lokasi wajib diisi.");
      return;
    }

    setErrorText(null);
    setSaving(true);

    try {
      const parsedYear = parseInt(tahunBerdiri.replace(/[^0-9]/g, ""), 10) || store.tahunBerdiri;
      const updated = await updateUMKM(store.id, userId, {
        namaUsaha,
        namaPemilik,
        kategori,
        lokasiKota,
        tahunBerdiri: parsedYear,
        fotoUrl: pickedPhoto ? pickedPhoto.dataUri : undefined,
        jamBuka: jamBuka.trim() || "08:00",
        jamTutup: jamTutup.trim() || "21:00",
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      setErrorText(err?.message || "Gagal menyimpan perubahan profil toko.");
    } finally {
      setSaving(false);
    }
  };

  const previewSource = pickedPhoto
    ? { uri: pickedPhoto.dataUri }
    : store?.fotoLocal
      ? store.fotoLocal
      : store?.fotoUrl
        ? { uri: store.fotoUrl }
        : null;

  return (
    <>
      <Modal
        visible={Boolean(store)}
        transparent
        animationType="fade"
        onRequestClose={handleClose}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(17, 17, 17, 0.72)",
            justifyContent: "center",
            padding: 16,
          }}
        >
          <View
            style={{
              width: "100%",
              maxWidth: 460,
              maxHeight: "92%",
              alignSelf: "center",
              position: "relative",
              paddingRight: 6,
              paddingBottom: 6,
            }}
          >
            <View
              style={{
                position: "absolute",
                top: 6,
                left: 6,
                right: 0,
                bottom: 0,
                backgroundColor: "#111111",
              }}
            />
            <View
              style={{
                backgroundColor: "#F4F4F4",
                borderWidth: 2,
                borderColor: "#111111",
                padding: 20,
                maxHeight: "100%",
                flexShrink: 1,
              }}
            >
              <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <Text
                  style={{
                    fontSize: 17,
                    fontWeight: "900",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Edit Profil Toko Saya
                </Text>
                <Text style={{ fontSize: 11.5, color: "#74787C", marginBottom: 14 }}>
                  Perubahan hanya berlaku pada gerai milik akun Anda. Skor audit tetap dikunci Admin.
                </Text>

                {errorText && (
                  <View
                    style={{
                      backgroundColor: "#FEE2E2",
                      borderColor: "#DC2626",
                      borderWidth: 1.5,
                      padding: 10,
                      marginBottom: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <Ionicons name="alert-circle" size={16} color="#991B1B" />
                    <Text style={{ fontSize: 12, color: "#991B1B", flex: 1, fontWeight: "700" }}>
                      {errorText}
                    </Text>
                  </View>
                )}

                {/* Foto Warung / Restoran */}
                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 6,
                  }}
                >
                  Foto Warung / Restoran
                </Text>
                <View
                  style={{
                    width: "100%",
                    height: 140,
                    backgroundColor: "#ECEEEF",
                    borderWidth: 2,
                    borderColor: "#111111",
                    marginBottom: 8,
                    overflow: "hidden",
                  }}
                >
                  {previewSource ? (
                    <Image
                      source={previewSource}
                      style={{ width: "100%", height: "100%" }}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
                      <Ionicons name="storefront-outline" size={32} color="#74787C" />
                    </View>
                  )}
                </View>

                {pickedPhoto ? (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 6,
                      backgroundColor: "#DCFCE7",
                      borderWidth: 1.5,
                      borderColor: "#111111",
                      paddingHorizontal: 8,
                      paddingVertical: 5,
                      marginBottom: 8,
                    }}
                  >
                    <Ionicons name="checkmark-circle" size={14} color="#1E5647" />
                    <Text
                      style={{
                        flex: 1,
                        fontFamily: MONO_FONT,
                        fontSize: 10,
                        fontWeight: "700",
                        color: "#111111",
                      }}
                      numberOfLines={1}
                    >
                      {pickedPhoto.fileName}
                      {pickedPhoto.sizeBytes ? ` (${formatPhotoSizeKB(pickedPhoto.sizeBytes)})` : ""}
                    </Text>
                    <Pressable
                      onPress={() => {
                        setPickedPhoto(null);
                      }}
                    >
                      <Text
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: 10,
                          fontWeight: "900",
                          color: "#991B1B",
                        }}
                      >
                        BATAL
                      </Text>
                    </Pressable>
                  </View>
                ) : null}

                <View style={{ flexDirection: "row", gap: 6, marginBottom: 12 }}>
                  <Pressable
                    onPress={() => {
                      setErrorText(null);
                      setCameraOpen(true);
                    }}
                    disabled={Boolean(pickingSource) || saving}
                    style={{
                      flex: 1,
                      backgroundColor: "#FFFFFF",
                      borderWidth: 1.5,
                      borderColor: "#111111",
                      paddingVertical: 8,
                      alignItems: "center",
                      flexDirection: "row",
                      justifyContent: "center",
                      gap: 5,
                    }}
                  >
                    <Ionicons name="camera-outline" size={14} color="#111111" />
                    <Text
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 10,
                        fontWeight: "800",
                        color: "#111111",
                      }}
                    >
                      KAMERA
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handlePickGallery}
                    disabled={Boolean(pickingSource) || saving}
                    style={{
                      flex: 1,
                      backgroundColor: "#FFFFFF",
                      borderWidth: 1.5,
                      borderColor: "#111111",
                      paddingVertical: 8,
                      alignItems: "center",
                      flexDirection: "row",
                      justifyContent: "center",
                      gap: 5,
                    }}
                  >
                    {pickingSource === "galeri" ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Ionicons name="images-outline" size={14} color="#111111" />
                    )}
                    <Text
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 10,
                        fontWeight: "800",
                        color: "#111111",
                      }}
                    >
                      GALERI
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={handlePickFileManager}
                    disabled={Boolean(pickingSource) || saving}
                    style={{
                      flex: 1,
                      backgroundColor: "#FFFFFF",
                      borderWidth: 1.5,
                      borderColor: "#111111",
                      paddingVertical: 8,
                      alignItems: "center",
                      flexDirection: "row",
                      justifyContent: "center",
                      gap: 5,
                    }}
                  >
                    {pickingSource === "file_manager" ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Ionicons name="folder-open-outline" size={14} color="#111111" />
                    )}
                    <Text
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 9.5,
                        fontWeight: "800",
                        color: "#111111",
                      }}
                    >
                      FILE MANAGER
                    </Text>
                  </Pressable>
                </View>

                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Nama Usaha
                </Text>
                <TextInput
                  style={{
                    borderWidth: 2,
                    borderColor: "#111111",
                    backgroundColor: "#FFFFFF",
                    padding: 10,
                    marginBottom: 10,
                    color: "#111111",
                  }}
                  value={namaUsaha}
                  onChangeText={setNamaUsaha}
                />

                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Nama Pemilik
                </Text>
                <TextInput
                  style={{
                    borderWidth: 2,
                    borderColor: "#111111",
                    backgroundColor: "#FFFFFF",
                    padding: 10,
                    marginBottom: 10,
                    color: "#111111",
                  }}
                  value={namaPemilik}
                  onChangeText={setNamaPemilik}
                />

                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 6,
                  }}
                >
                  Kategori Kuliner
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={{ marginBottom: 10 }}
                >
                  <View style={{ flexDirection: "row", gap: 6 }}>
                    {KATEGORI_PILIHAN.map((cat) => {
                      const selected = kategori === cat;
                      return (
                        <Pressable
                          key={cat}
                          onPress={() => {
                            setKategori(cat);
                          }}
                          style={{
                            paddingHorizontal: 10,
                            paddingVertical: 6,
                            borderWidth: 1.5,
                            borderColor: "#111111",
                            backgroundColor: selected ? "#52B79B" : "#FFFFFF",
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: MONO_FONT,
                              fontSize: 10.5,
                              fontWeight: selected ? "800" : "600",
                              color: "#111111",
                            }}
                          >
                            {cat}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </ScrollView>

                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Lokasi Toko
                </Text>
                <TextInput
                  style={{
                    borderWidth: 2,
                    borderColor: "#111111",
                    backgroundColor: "#FFFFFF",
                    padding: 10,
                    marginBottom: 10,
                    color: "#111111",
                  }}
                  value={lokasiKota}
                  onChangeText={setLokasiKota}
                />

                <Text
                  style={{
                    fontSize: 11,
                    fontWeight: "800",
                    color: "#111111",
                    letterSpacing: 0.7,
                    textTransform: "uppercase",
                    marginBottom: 4,
                  }}
                >
                  Tahun Berdiri
                </Text>
                <TextInput
                  style={{
                    borderWidth: 2,
                    borderColor: "#111111",
                    backgroundColor: "#FFFFFF",
                    padding: 10,
                    marginBottom: 10,
                    color: "#111111",
                  }}
                  keyboardType="numeric"
                  value={tahunBerdiri}
                  onChangeText={setTahunBerdiri}
                />

                <View style={{ flexDirection: "row", gap: 10, marginBottom: 14 }}>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "800",
                        color: "#111111",
                        letterSpacing: 0.7,
                        textTransform: "uppercase",
                        marginBottom: 4,
                      }}
                    >
                      Jam Buka (HH:MM)
                    </Text>
                    <TextInput
                      style={{
                        borderWidth: 2,
                        borderColor: "#111111",
                        backgroundColor: "#FFFFFF",
                        padding: 10,
                        color: "#111111",
                      }}
                      placeholder="08:00"
                      placeholderTextColor="#74787C"
                      value={jamBuka}
                      onChangeText={setJamBuka}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontSize: 11,
                        fontWeight: "800",
                        color: "#111111",
                        letterSpacing: 0.7,
                        textTransform: "uppercase",
                        marginBottom: 4,
                      }}
                    >
                      Jam Tutup (HH:MM)
                    </Text>
                    <TextInput
                      style={{
                        borderWidth: 2,
                        borderColor: "#111111",
                        backgroundColor: "#FFFFFF",
                        padding: 10,
                        color: "#111111",
                      }}
                      placeholder="21:00"
                      placeholderTextColor="#74787C"
                      value={jamTutup}
                      onChangeText={setJamTutup}
                    />
                  </View>
                </View>

                <View style={{ flexDirection: "row", justifyContent: "flex-end", gap: 10 }}>
                  <Pressable
                    style={{
                      backgroundColor: "#F4F4F4",
                      borderWidth: 2,
                      borderColor: "#111111",
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                    }}
                    onPress={handleClose}
                  >
                    <Text
                      style={{
                        fontFamily: MONO_FONT,
                        fontSize: 11,
                        fontWeight: "800",
                        color: "#111111",
                      }}
                    >
                      BATAL
                    </Text>
                  </Pressable>
                  <Pressable
                    style={{
                      backgroundColor: "#52B79B",
                      borderWidth: 2,
                      borderColor: "#111111",
                      paddingHorizontal: 16,
                      paddingVertical: 9,
                      opacity: saving ? 0.65 : 1,
                    }}
                    onPress={handleSave}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Text
                        style={{
                          fontFamily: MONO_FONT,
                          fontSize: 11,
                          fontWeight: "900",
                          color: "#111111",
                        }}
                      >
                        SIMPAN PERUBAHAN
                      </Text>
                    )}
                  </Pressable>
                </View>
              </ScrollView>
            </View>
          </View>
        </View>
      </Modal>

      <CameraCaptureModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCaptured={(photo) => {
          setPickedPhoto(photo);
          setErrorText(null);
        }}
      />
    </>
  );
}
