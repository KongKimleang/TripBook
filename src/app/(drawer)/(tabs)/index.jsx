import { useRouter } from "expo-router";
import { Pressable, View } from "react-native";
import HeartButton from "../../../components/suggested/HeartButton";
import LikeableImage from "../../../components/suggested/LikeableImage";
import SuggestedCard from "../../../components/suggested/SuggestedCard";
import AppText from "../../../components/ui/AppText";
import Card from "../../../components/ui/Card";
import Screen from "../../../components/ui/Screen";
import { useAuth } from "../../../context/AuthContext";
import { useLikes } from "../../../context/LikesContext";
import { sortedSuggested } from "../../../lib/suggested";
import { spacing } from "../../../theme/tokens";

export default function Home() {
  const { user } = useAuth();
  const { isLiked, like, toggleLike } = useLikes();
  const router = useRouter();
  const [top, ...rest] = sortedSuggested();
  const open = (p) => router.push(`/suggested/${p.id}`);
  const firstName = user?.name?.split(" ")[0] ?? "";

  return (
    <Screen scroll>
      <AppText variant="title">Where to next{firstName ? `, ${firstName}` : ""}?</AppText>
      <AppText color="muted" style={{ marginBottom: spacing.md }}>
        Ready-made trip plans. Take one and make it yours. Double-tap a picture to save it.
      </AppText>

      <AppText variant="caption" color="primary" style={{ fontWeight: "700", marginBottom: spacing.xs }}>TOP PICK</AppText>
      <Card style={{ padding: 0, overflow: "hidden" }}>
        <LikeableImage plan={top} iconSize={56} style={{ width: "100%", height: 200 }}
          onPress={() => open(top)} onDoubleTap={() => like(top.id)} />
        <Pressable onPress={() => open(top)} style={{ padding: spacing.md }}>
          <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
            <View style={{ flex: 1, marginRight: spacing.sm }}>
              <AppText variant="title">{top.destination}</AppText>
              <AppText color="muted">{top.title} · {top.days} days</AppText>
            </View>
            <HeartButton liked={isLiked(top.id)} onPress={() => toggleLike(top.id)} />
          </View>
          <AppText style={{ marginTop: spacing.xs }}>{top.summary}</AppText>
        </Pressable>
      </Card>

      <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>More ideas</AppText>
      {rest.map((p) => (
        <SuggestedCard
          key={p.id}
          plan={p}
          liked={isLiked(p.id)}
          onOpen={() => open(p)}
          onLike={() => like(p.id)}
          onToggleLike={() => toggleLike(p.id)}
        />
      ))}
    </Screen>
  );
}