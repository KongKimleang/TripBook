import { Pressable, View } from "react-native";
import { radius } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Card from "../ui/Card";
import HeartButton from "./HeartButton";
import LikeableImage from "./LikeableImage";

export default function SuggestedCard({ plan, liked, onOpen, onLike, onToggleLike }) {
  return (
    <Card style={{ padding: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <LikeableImage
          plan={plan}
          iconSize={28}
          style={{ width: 88, height: 88, borderRadius: radius.md }}
          onPress={onOpen}
          onDoubleTap={onLike}
        />
        <Pressable onPress={onOpen} style={{ flex: 1, marginLeft: 12 }}>
          <AppText variant="subtitle" numberOfLines={1}>{plan.destination}</AppText>
          <AppText color="muted" numberOfLines={1}>{plan.title}</AppText>
          <AppText variant="caption" color="muted">{plan.days} days · from {plan.fromPlace}</AppText>
        </Pressable>
        <HeartButton liked={liked} onPress={onToggleLike} />
      </View>
    </Card>
  );
}