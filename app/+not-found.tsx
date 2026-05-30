import { Link } from "expo-router";
import { Text, View } from "react-native";

export default function NotFound() {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: "600" }}>Strona nie znaleziona</Text>
      <Link href="/" style={{ fontSize: 16, color: "#007AFF" }}>
        Wróć do strony głównej
      </Link>
    </View>
  );
}
