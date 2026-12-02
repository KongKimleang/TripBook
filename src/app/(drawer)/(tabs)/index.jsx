import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView } from "react-native";
import HeroCard from "../../../components/suggested/HeroCard";
import PlanTile from "../../../components/suggested/PlanTile";
import SuggestedCard from "../../../components/suggested/SuggestedCard";
import AppText from "../../../components/ui/AppText";
import Chip from "../../../components/ui/Chip";
import { useAuth } from "../../../context/AuthContext";
import { useLikes } from "../../../context/LikesContext";
import { useTheme } from "../../../context/ThemeContext";
import { CATEGORIES, categoryOf, sortedSuggested } from "../../../lib/suggested";
import { spacing } from "../../../theme/tokens";

export default function Home() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { isLiked, like, toggleLike } = useLikes();
  const router = useRouter();
  const [category, setCategory] = useState("All");

  const all = sortedSuggested();
  const [top, ...rest] = all;
  const popular = rest.slice(0, 4); // ranks 2 to 5
  const explore = category === "All" ? all : all.filter((p) => categoryOf(p) === category);
  const open = (p) => router.push(`/suggested/${p.id}`);
  const firstName = user?.name?.split(" ")[0] ?? "";

  // the same like actions for every card
  const likeProps = (p) => ({
    liked: isLiked(p.id),
    onOpen: () => open(p),
    onLike: () => like(p.id),
    onToggleLike: () => toggleLike(p.id),
  });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
    >
      <AppText color="muted">Hello{firstName ? `, ${firstName}` : ""}</AppText>
      <AppText variant="title" style={{ marginBottom: spacing.md }}>Where to next?</AppText>

      <HeroCard plan={top} {...likeProps(top)} />

      <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>Popular right now</AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -spacing.md }}
        contentContainerStyle={{ paddingHorizontal: spacing.md }}
      >
        {popular.map((p) => <PlanTile key={p.id} plan={p} {...likeProps(p)} />)}
      </ScrollView>

      <AppText variant="subtitle" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>Explore by type</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        {CATEGORIES.map((c) => (
          <Chip key={c} label={c} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>

      {explore.length === 0 ? (
        <AppText color="muted">No plans of this type yet.</AppText>
      ) : (
        explore.map((p) => <SuggestedCard key={p.id} plan={p} {...likeProps(p)} />)
      )}

      <AppText variant="caption" color="muted" style={{ textAlign: "center", marginTop: spacing.md }}>
        Tip: double-tap any picture to save it.
      </AppText>
    </ScrollView>
  );
}