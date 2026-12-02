import { View, useWindowDimensions } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import HeartButton from "./HeartButton";
import LikeableImage from "./LikeableImage";

export default function HeroCard({ plan, liked, onOpen, onLike, onToggleLike }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const height = Math.round((width - spacing.md * 2) * 0.75);

  return (
    <View style={{ borderRadius: radius.lg, overflow: "hidden", marginBottom: spacing.lg }}>
      <LikeableImage plan={plan} iconSize={56} style={{ width: "100%", height }} onPress={onOpen} onDoubleTap={onLike} />

      {/* text on a dark band; pointerEvents="none" lets taps reach the picture underneath */}
      <View
        pointerEvents="none"
        style={{
          position: "absolute", left: 0, right: 0, bottom: 0,
          padding: spacing.md, backgroundColor: "rgba(0,0,0,0.45)",
        }}
      >
        <View style={{
          alignSelf: "flex-start", backgroundColor: theme.primary, borderRadius: radius.pill,
          paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6,
        }}>
          <AppText variant="caption" color="#FFFFFF" style={{ fontWeight: "700" }}>
            TOP PICK · {plan.days} DAYS
          </AppText>
        </View>
        <AppText variant="display" color="#FFFFFF" numberOfLines={1}>{plan.destination}</AppText>
        <AppText color="#FFFFFF" numberOfLines={1}>{plan.title} · from {plan.fromPlace}</AppText>
      </View>

      <View style={{
        position: "absolute", top: 12, right: 12, width: 44, height: 44, borderRadius: 22,
        backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center",
      }}>
        <HeartButton liked={liked} onPress={onToggleLike} size={24} />
      </View>
    </View>
  );
}