import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { Pressable } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import AppText from "./AppText";

export default function BackButton() {
  const router = useRouter();
  const { theme } = useTheme();

  function goBack() {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  }

  return (
    <Pressable
      onPress={goBack}
      hitSlop={12}
      accessibilityRole="button"
      accessibilityLabel="Go back"
      style={{ flexDirection: "row", alignItems: "center", marginLeft: 8 }}
    >
      <Ionicons name="chevron-back" size={26} color={theme.primary} />
      <AppText color="primary">Back</AppText>
    </Pressable>
  );
}