import { Ionicons } from "@expo/vector-icons";
import { Pressable, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { addDays, dateOnly, formatDate, tripDuration } from "../../lib/dates";
import { spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import PlanCard from "./PlanCard";

export default function PlansSection({ trip, plans, totals, onOpen, onAdd }) {
  const { theme } = useTheme();
  const start = dateOnly(trip.startDate);
  // also show days of plans that fall outside a shortened trip
  const days = Math.max(tripDuration(trip), ...plans.map((p) => p.day));

  return (
    <View>
      <AppText variant="title">Trip plan</AppText>
      {Array.from({ length: days }, (_, i) => i + 1).map((day) => {
        const list = plans.filter((p) => p.day === day);
        return (
          <View key={day} style={{ marginTop: spacing.md }}>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.sm }}>
              <View>
                <AppText variant="subtitle">Day {day}</AppText>
                <AppText variant="caption" color="muted">{formatDate(addDays(start, day - 1))}</AppText>
              </View>
              <Pressable onPress={() => onAdd(day)} hitSlop={10} accessibilityLabel={`Add a plan to day ${day}`}>
                <Ionicons name="add-circle" size={32} color={theme.primary} />
              </Pressable>
            </View>
            {list.length === 0 ? (
              <AppText color="muted">No plans yet. Tap + to add one.</AppText>
            ) : (
              list.map((p) => <PlanCard key={p.$id} plan={p} spent={totals[p.$id]} onPress={() => onOpen(p)} />)
            )}
          </View>
        );
      })}
    </View>
  );
}