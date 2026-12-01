import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, useWindowDimensions, View } from "react-native";
import HeartButton from "../../components/suggested/HeartButton";
import LikeableImage from "../../components/suggested/LikeableImage";
import AppText from "../../components/ui/AppText";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import DateField from "../../components/ui/DateField";
import { useAuth } from "../../context/AuthContext";
import { useLikes } from "../../context/LikesContext";
import { useTheme } from "../../context/ThemeContext";
import { addDays, formatDate, formatTime, todayStr } from "../../lib/dates";
import { getSuggested, takeSuggestedPlan } from "../../lib/suggested";
import { spacing } from "../../theme/tokens";

export default function SuggestedDetail() {
  const { id } = useLocalSearchParams();
  const plan = getSuggested(id);
  const { user } = useAuth();
  const { theme } = useTheme();
  const { isLiked, like, toggleLike } = useLikes();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [start, setStart] = useState(addDays(todayStr(), 7)); // a week from today
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  if (!plan) {
    return (
      <View style={{ flex: 1, padding: spacing.md, backgroundColor: theme.bg }}>
        <AppText>This plan could not be found.</AppText>
      </View>
    );
  }

  async function take() {
    if (start < todayStr()) return setError("Pick today or a later date.");
    setError("");
    setBusy(true);
    try {
      const trip = await takeSuggestedPlan(user, plan, start);
      router.replace(`/trip/${trip.$id}`); // go straight to the new trip
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <Stack.Screen options={{ title: plan.destination }} />

      <LikeableImage plan={plan} iconSize={64} style={{ width, height: width * 0.6 }} onDoubleTap={() => like(plan.id)} />

      <View style={{ padding: spacing.md }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <AppText variant="title">{plan.title}</AppText>
            <AppText color="muted">{plan.fromPlace} → {plan.destination} · {plan.days} days</AppText>
          </View>
          <HeartButton liked={isLiked(plan.id)} onPress={() => toggleLike(plan.id)} size={30} />
        </View>
        <AppText style={{ marginTop: spacing.sm }}>{plan.summary}</AppText>

        {Array.from({ length: plan.days }, (_, i) => i + 1).map((day) => (
          <View key={day} style={{ marginTop: spacing.md }}>
            <AppText variant="subtitle" style={{ marginBottom: spacing.xs }}>Day {day}</AppText>
            {plan.items.filter((it) => it.day === day).map((it, i) => (
              <Card key={i} style={{ padding: 12 }}>
                <View style={{ flexDirection: "row" }}>
                  <AppText variant="caption" color="primary" style={{ width: 72, fontWeight: "700" }}>{formatTime(it.time)}</AppText>
                  <View style={{ flex: 1 }}>
                    <AppText style={{ fontWeight: "600" }}>{it.title}</AppText>
                    {it.note ? <AppText variant="caption" color="muted">{it.note}</AppText> : null}
                  </View>
                </View>
              </Card>
            ))}
          </View>
        ))}

        <Card style={{ marginTop: spacing.lg }}>
          <AppText variant="subtitle">Take this plan</AppText>
          <AppText color="muted" style={{ marginBottom: spacing.md }}>
            We copy it into a new trip that you own. You and your friends can change anything afterwards.
          </AppText>
          <DateField label="Start date" value={start} onChange={setStart} />
          <AppText variant="caption" color="muted" style={{ marginTop: -8, marginBottom: spacing.md }}>
            Ends on {formatDate(addDays(start, plan.days - 1))}
          </AppText>
          {error ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{error}</AppText> : null}
          <Button title="Create my trip" onPress={take} loading={busy} />
        </Card>
      </View>
    </ScrollView>
  );
}