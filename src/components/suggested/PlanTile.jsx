import { Pressable, View } from "react-native";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import HeartButton from "./HeartButton";
import LikeableImage from "./LikeableImage";

const W = 210;

export default function PlanTile({ plan, liked, onOpen, onLike, onToggleLike }) {
  return (
    <View style={{ width: W, marginRight: spacing.md }}>
      <View>
        <LikeableImage plan={plan} iconSize={36} style={{ width: W, height: 150, borderRadius: radius.lg }}
          onPress={onOpen} onDoubleTap={onLike} />
        <View style={{
          position: "absolute", top: 8, right: 8, width: 36, height: 36, borderRadius: 18,
          backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center",
        }}>
          <HeartButton liked={liked} onPress={onToggleLike} size={20} />
        </View>
        <View pointerEvents="none" style={{
          position: "absolute", left: 8, bottom: 8, backgroundColor: "rgba(0,0,0,0.55)",
          borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 3,
        }}>
          <AppText variant="caption" color="#FFFFFF" style={{ fontWeight: "700" }}>{plan.days} days</AppText>
        </View>
      </View>
      <Pressable onPress={onOpen} style={{ paddingTop: spacing.sm }}>
        <AppText variant="subtitle" numberOfLines={1}>{plan.destination}</AppText>
        <AppText variant="caption" color="muted" numberOfLines={1}>{plan.title}</AppText>
      </Pressable>
    </View>
  );
}