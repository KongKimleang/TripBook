import { Ionicons } from "@expo/vector-icons";
import { useRef } from "react";
import { Pressable } from "react-native";
import ReanimatedSwipeable from "react-native-gesture-handler/ReanimatedSwipeable";
import { useTheme } from "../../context/ThemeContext";
import { radius, spacing } from "../../theme/tokens";
import AppText from "./AppText";

export default function SwipeDelete({ children, onDelete, enabled = true }) {
  const { theme } = useTheme();
  const ref = useRef(null);
  if (!enabled) return children;

  const action = () => (
    <Pressable
      onPress={() => { ref.current?.close(); onDelete(); }}
      accessibilityLabel="Delete"
      style={{
        width: 88, marginBottom: spacing.sm, backgroundColor: theme.danger, alignItems: "center",
        justifyContent: "center", borderTopRightRadius: radius.lg, borderBottomRightRadius: radius.lg,
      }}
    >
      <Ionicons name="trash-outline" size={22} color="#FFFFFF" />
      <AppText variant="caption" color="#FFFFFF" style={{ fontWeight: "700" }}>Delete</AppText>
    </Pressable>
  );

  return (
    <ReanimatedSwipeable ref={ref} renderRightActions={action} overshootRight={false} friction={2}>
      {children}
    </ReanimatedSwipeable>
  );
}