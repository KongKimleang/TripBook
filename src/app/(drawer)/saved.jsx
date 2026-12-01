import { useRouter } from "expo-router";
import SuggestedCard from "../../components/suggested/SuggestedCard";
import AppText from "../../components/ui/AppText";
import Button from "../../components/ui/Button";
import Screen from "../../components/ui/Screen";
import { useLikes } from "../../context/LikesContext";
import { sortedSuggested } from "../../lib/suggested";
import { spacing } from "../../theme/tokens";

export default function Saved() {
  const { isLiked, like, toggleLike } = useLikes();
  const router = useRouter();
  const saved = sortedSuggested().filter((p) => isLiked(p.id));

  return (
    <Screen scroll>
      {saved.length === 0 ? (
        <>
          <AppText variant="subtitle">No saved plans yet</AppText>
          <AppText color="muted" style={{ marginBottom: spacing.md }}>
            On Home, double-tap a picture or tap the heart to save a plan here.
          </AppText>
          <Button title="Browse plans" variant="outline" onPress={() => router.push("/")} />
        </>
      ) : (
        saved.map((p) => (
          <SuggestedCard
            key={p.id}
            plan={p}
            liked
            onOpen={() => router.push(`/suggested/${p.id}`)}
            onLike={() => like(p.id)}
            onToggleLike={() => toggleLike(p.id)}
          />
        ))
      )}
    </Screen>
  );
}