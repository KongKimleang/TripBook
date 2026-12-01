import { Ionicons } from "@expo/vector-icons";
import { Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from "react-native-reanimated";
import { useTheme } from "../../context/ThemeContext";

export default function HeartButton({ liked, onPress, size = 26 }) {
  const { theme } = useTheme();
  const scale = useSharedValue(1);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  function press() {
    scale.value = withSequence(withTiming(1.35, { duration: 110 }), withSpring(1));
    onPress();
  }

  return (
    <Pressable
      onPress={press}
      hitSlop={10}
      accessibilityRole="button"
      accessibilityLabel={liked ? "Remove from saved plans" : "Save this plan"}
      style={{ padding: 4 }}
    >
      <Animated.View style={style}>
        <Ionicons name={liked ? "heart" : "heart-outline"} size={size} color={liked ? theme.primary : theme.muted} />
      </Animated.View>
    </Pressable>
  );
}