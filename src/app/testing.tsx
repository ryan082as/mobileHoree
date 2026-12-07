import { styles } from "@/styles/evaluasiStyles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Halaman informasi bahwa pendaftaran & perubahan profil/skor gerai UMKM
 * dikelola penuh oleh Admin petaRasa melalui database Supabase.
 */
export default function testing() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Pressable style={styles.backRow} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={20} color="#489347" />
          <Text style={styles.backText}>Kembali ke Dashboard</Text>
        </Pressable>

        <View style={styles.card}>
          <Pressable
            style={styles.submitBtn}
            onPress={() => router.replace("/")}
          >
            <Text style={styles.submitBtnText}>Kembali ke Beranda</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
