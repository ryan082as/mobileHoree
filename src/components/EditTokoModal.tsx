import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { updateUMKM } from "@/services/umkmService";
import { KategoriKuliner, UMKMKulinerData } from "@/types/umkm";
import { styles } from "@/styles/kelolaStyles";

const KATEGORI_PILIHAN: Exclude<KategoriKuliner, "Semua">[] = [
  "Makanan Berat",
  "Minuman & Kopi",
  "Snack & Oleh-oleh",
  "Frozen Food",
  "Bakery & Pastry",
  "Katering",
];

interface EditTokoModalProps {
  store: UMKMKulinerData | null;
  userId: string;
  onClose: () => void;
  onUpdated: (updatedStore: UMKMKulinerData) => void;
}

/**
 * Reusable modal allowing a logged-in UMKM owner to edit only their own store profile fields
 * while audit scores remain protected by database RLS and triggers.
 */
export function EditTokoModal({ store, userId, onClose, onUpdated }: EditTokoModalProps) {
  const [namaUsaha, setNamaUsaha] = useState("");
  const [namaPemilik, setNamaPemilik] = useState("");
  const [kategori, setKategori] = useState<Exclude<KategoriKuliner, "Semua">>("Makanan Berat");
  const [lokasiKota, setLokasiKota] = useState("");
  const [tahunBerdiri, setTahunBerdiri] = useState("2020");
  const [fotoUrl, setFotoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  useEffect(() => {
    if (!store) return;
    setNamaUsaha(store.namaUsaha);
    setNamaPemilik(store.namaPemilik);
    setKategori(store.kategori);
    setLokasiKota(store.lokasiKota);
    setTahunBerdiri(String(store.tahunBerdiri || 2020));
    setFotoUrl(store.fotoLocal ? "" : store.fotoUrl || "");
    setErrorText(null);
  }, [store]);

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
        fotoUrl: store.fotoLocal && !fotoUrl.trim() ? undefined : fotoUrl,
      });
      onUpdated(updated);
      onClose();
    } catch (err: any) {
      setErrorText(err?.message || "Gagal menyimpan perubahan profil toko.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal visible={Boolean(store)} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={[styles.modalOuter, { maxWidth: 480, maxHeight: "90%" }]}>
          <View style={styles.modalShadow} />
          <View style={[styles.modalCard, { maxHeight: "100%" }]}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>EDIT PROFIL TOKO SAYA</Text>
              <Text style={styles.modalSubtitle}>
                Perubahan hanya berlaku pada gerai milik akun Anda. Skor audit tetap dikunci Admin.
              </Text>

              {errorText && (
                <View
                  style={{
                    backgroundColor: "#FEE2E2",
                    borderColor: "#991B1B",
                    borderWidth: 2,
                    padding: 10,
                    marginBottom: 14,
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <Ionicons name="alert-circle" size={16} color="#991B1B" />
                  <Text style={{ fontSize: 12, fontWeight: "700", color: "#991B1B", flex: 1 }}>
                    {errorText}
                  </Text>
                </View>
              )}

              <Text style={styles.modalLabel}>NAMA USAHA</Text>
              <TextInput
                style={styles.modalInput}
                placeholderTextColor="#74787C"
                value={namaUsaha}
                onChangeText={setNamaUsaha}
              />

              <Text style={styles.modalLabel}>NAMA PEMILIK</Text>
              <TextInput
                style={styles.modalInput}
                placeholderTextColor="#74787C"
                value={namaPemilik}
                onChangeText={setNamaPemilik}
              />

              <Text style={styles.modalLabel}>KATEGORI KULINER</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 14 }}
              >
                <View style={{ flexDirection: "row", gap: 8 }}>
                  {KATEGORI_PILIHAN.map((cat) => {
                    const selected = kategori === cat;
                    return (
                      <Pressable
                        key={cat}
                        onPress={() => setKategori(cat)}
                        style={{
                          paddingHorizontal: 12,
                          paddingVertical: 7,
                          borderWidth: 2,
                          borderColor: "#111111",
                          backgroundColor: selected ? "#52B79B" : "#FFFFFF",
                        }}
                      >
                        <Text
                          style={{
                            fontSize: 11,
                            fontWeight: "800",
                            letterSpacing: 0.5,
                            textTransform: "uppercase",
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

              <Text style={styles.modalLabel}>LOKASI TOKO</Text>
              <TextInput
                style={styles.modalInput}
                placeholderTextColor="#74787C"
                value={lokasiKota}
                onChangeText={setLokasiKota}
              />

              <Text style={styles.modalLabel}>TAHUN BERDIRI</Text>
              <TextInput
                style={styles.modalInput}
                placeholderTextColor="#74787C"
                keyboardType="numeric"
                value={tahunBerdiri}
                onChangeText={setTahunBerdiri}
              />

              <Text style={styles.modalLabel}>URL FOTO GERAI (OPSIONAL)</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Kosongkan untuk tetap memakai foto bawaan"
                placeholderTextColor="#74787C"
                autoCapitalize="none"
                autoCorrect={false}
                value={fotoUrl}
                onChangeText={setFotoUrl}
              />

              <View style={styles.modalActionsRow}>
                <View style={styles.shadowBtnOuter}>
                  <View style={styles.shadowBtnBackdrop} />
                  <Pressable
                    style={({ pressed }) => [styles.outlineBtn, pressed && styles.btnPressed]}
                    onPress={onClose}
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
                      pressed && !saving && styles.btnPressed,
                      saving && { opacity: 0.65 },
                    ]}
                    onPress={handleSave}
                    disabled={saving}
                  >
                    {saving ? (
                      <ActivityIndicator size="small" color="#111111" />
                    ) : (
                      <Text style={styles.btnText}>SIMPAN PERUBAHAN</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );
}
