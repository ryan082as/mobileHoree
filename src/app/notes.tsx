import { styles } from "@/styles/aboutStyles";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable, ScrollView, Text } from "react-native";

export default function AboutScreen() {
  const router = useRouter();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable
        style={styles.backBtn}
        onPress={() =>
          router.canGoBack() ? router.back() : router.replace("/")
        }
        textInputStyle={styles.textInput}
      >
        <Ionicons name="arrow-back" size={18} color="#ffffff" />
        <Text style={styles.backBtnText}>Kembali ke Dashboard</Text>
      </Pressable>
    </ScrollView>
  );
}
