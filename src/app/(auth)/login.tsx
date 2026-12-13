import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Linking from "expo-linking";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";
import { signInStarterUmkmIfMatched } from "@/database/migration/seedData";
import { styles } from "@/styles/loginStyles";

const ADMIN_WHATSAPP_URL =
  "https://wa.me/6282230234098?text=" +
  encodeURIComponent("Halo Admin petaRasa, saya ingin mendaftar akun Admin.");
const ADMIN_TEL_URL = "tel:+6282230234098";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  const showNotice = (type: "error" | "success", title: string, text: string) => {
    setFeedback({ type, text });
    if (Platform.OS !== "web") {
      Alert.alert(title, text);
    }
  };

  const switchMode = (registerMode: boolean) => {
    setIsRegistering(registerMode);
    setFeedback(null);
  };

  const handleContactAdmin = async () => {
    try {
      if (Platform.OS === "web" && typeof window !== "undefined") {
        window.open(ADMIN_WHATSAPP_URL, "_blank", "noopener,noreferrer");
        return;
      }
      const canOpenWa = await Linking.canOpenURL(ADMIN_WHATSAPP_URL);
      if (canOpenWa) {
        await Linking.openURL(ADMIN_WHATSAPP_URL);
        return;
      }
      await Linking.openURL(ADMIN_TEL_URL);
    } catch {
      showNotice(
        "error",
        "Tidak Dapat Membuka Tautan",
        "Silakan hubungi Admin petaRasa secara manual melalui +62 822-3023-4098."
      );
    }
  };

  const handleAuth = async () => {
    const cleanEmail = email.trim();
    const cleanPassword = password.trim();
    const cleanName = namaLengkap.trim();

    setFeedback(null);

    if (!cleanEmail || !cleanPassword) {
      showNotice("error", "Data Belum Lengkap", "Mohon isi alamat email dan kata sandi Anda.");
      return;
    }

    if (cleanPassword.length < 6) {
      showNotice("error", "Kata Sandi Terlalu Pendek", "Kata sandi minimal harus terdiri dari 6 karakter.");
      return;
    }

    if (isRegistering && !cleanName) {
      showNotice("error", "Nama Wajib Diisi", "Mohon isi nama lengkap Anda untuk mendaftar.");
      return;
    }

    setLoading(true);
    try {
      if (isRegistering) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPassword,
          options: {
            data: {
              nama_lengkap: cleanName,
              role: "pengguna",
            },
          },
        });

        if (error) {
          showNotice("error", "Pendaftaran Gagal", error.message);
          return;
        }

        if (data.session) {
          return;
        }

        showNotice(
          "success",
          "Pendaftaran Berhasil!",
          "Akun pengguna berhasil didaftarkan. Silakan masuk menggunakan email dan kata sandi Anda."
        );
        setIsRegistering(false);
        setPassword("");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPassword,
        });

        if (error) {
          const starterResult = await signInStarterUmkmIfMatched(cleanEmail, cleanPassword);
          if (starterResult === null) {
            return;
          }
          showNotice("error", "Akses Ditolak", starterResult || error.message);
          return;
        }
      }
    } catch (err: any) {
      console.error("Auth Exception:", err);
      showNotice(
        "error",
        "Gangguan Koneksi",
        err?.message || "Tidak dapat terhubung ke server autentikasi Supabase."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.cardWrapper}>
            <View style={styles.cardShadowContainer}>
              <View style={styles.cardShadowBackdrop} />

              <View style={styles.mainCard}>
                {/* Header */}
                <View style={styles.headerSection}>
                  <View style={styles.logoCircle}>
                    <Image
                      source={require("@/assets/images/petarasa-logo.png")}
                      style={styles.logoImage}
                      resizeMode="contain"
                    />
                  </View>

                  <Text style={styles.brandTitle}>
                    {isRegistering ? "DAFTAR" : "MASUK"}
                  </Text>

                  <Text style={styles.brandSubtitle}>
                    Masukkan email dan kata sandi Anda. Jika belum punya akun silakan daftar terlebih dahulu
                  </Text>
                </View>

                {/* Split Tab Bar (01 / MASUK | 02 / DAFTAR) */}
                <View style={styles.tabBar}>
                  <Pressable
                    style={[
                      styles.tabItem,
                      styles.tabItemLeft,
                      !isRegistering ? styles.tabActive : styles.tabInactive,
                    ]}
                    onPress={() => switchMode(false)}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        !isRegistering ? styles.tabTextActive : styles.tabTextInactive,
                      ]}
                    >
                      01 / MASUK
                    </Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.tabItem,
                      isRegistering ? styles.tabActive : styles.tabInactive,
                    ]}
                    onPress={() => switchMode(true)}
                  >
                    <Text
                      style={[
                        styles.tabText,
                        isRegistering ? styles.tabTextActive : styles.tabTextInactive,
                      ]}
                    >
                      02 / DAFTAR
                    </Text>
                  </Pressable>
                </View>

                {/* Form Body */}
                <View style={styles.formBody}>
                  {feedback && (
                    <View
                      style={[
                        styles.feedbackBox,
                        feedback.type === "error" ? styles.errorBox : styles.successBox,
                      ]}
                    >
                      <Ionicons
                        name={feedback.type === "error" ? "alert-circle" : "checkmark-circle"}
                        size={18}
                        color={feedback.type === "error" ? "#991B1B" : "#1E5647"}
                      />
                      <Text
                        style={[
                          styles.feedbackText,
                          feedback.type === "error" ? styles.errorText : styles.successText,
                        ]}
                      >
                        {feedback.text}
                      </Text>
                    </View>
                  )}

                  {isRegistering && (
                    <>
                      <Text style={styles.inputLabel}>NAMA LENGKAP</Text>
                      <View style={styles.inputWrapper}>
                        <TextInput
                          style={styles.textInput}
                          placeholder="Contoh: Ahmad Farhan"
                          placeholderTextColor="#74787C"
                          value={namaLengkap}
                          onChangeText={setNamaLengkap}
                          autoCapitalize="words"
                        />
                      </View>
                    </>
                  )}

                  <Text style={styles.inputLabel}>EMAIL</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.textInput}
                      placeholder="example@gmail.com"
                      placeholderTextColor="#74787C"
                      value={email}
                      onChangeText={setEmail}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                  </View>

                  <Text style={styles.inputLabel}>KATA SANDI</Text>
                  <View style={styles.inputWrapper}>
                    <TextInput
                      style={styles.textInput}
                      placeholder="Minimal 6 karakter"
                      placeholderTextColor="#74787C"
                      value={password}
                      onChangeText={setPassword}
                      secureTextEntry={!showPassword}
                      autoCapitalize="none"
                      autoCorrect={false}
                    />
                    <Pressable
                      style={styles.eyeButton}
                      onPress={() => setShowPassword((prev) => !prev)}
                      hitSlop={8}
                    >
                      <Ionicons
                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                        size={20}
                        color="#74787C"
                      />
                    </Pressable>
                  </View>

                  {/* Submit Button */}
                  <View style={styles.submitBtnOuter}>
                    <View style={styles.submitBtnShadow} />
                    <Pressable
                      style={({ pressed }) => [
                        styles.submitBtn,
                        pressed && !loading && styles.submitBtnPressed,
                        loading && styles.submitBtnDisabled,
                      ]}
                      onPress={handleAuth}
                      disabled={loading}
                    >
                      {loading ? (
                        <View style={styles.submitBtnContent}>
                          <ActivityIndicator size="small" color="#111111" />
                          <Text style={styles.submitBtnText}>MEMPROSES...</Text>
                        </View>
                      ) : (
                        <View style={styles.submitBtnContent}>
                          <Text style={styles.submitBtnText}>
                            {isRegistering ? "DAFTAR" : "MASUK"}
                          </Text>
                          <Ionicons name="arrow-forward" size={17} color="#111111" />
                        </View>
                      )}
                    </Pressable>
                  </View>

                  {/* Daftar Admin Info */}
                  <View style={styles.noticeBox}>
                    <Ionicons
                      name="storefront-outline"
                      size={16}
                      color="#74787C"
                      style={{ marginTop: 1 }}
                    />
                    <Text style={styles.noticeText}>
                      <Text style={styles.noticeTextBold}>Daftar Admin? </Text>
                      Hubungi Admin petaRasa untuk pembuatan akun{" "}
                      <Text
                        style={styles.noticeLink}
                        onPress={handleContactAdmin}
                        accessibilityRole="link"
                      >
                        klik ini
                      </Text>
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
