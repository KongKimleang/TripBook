import { Ionicons } from "@expo/vector-icons";
import { Pressable, useWindowDimensions, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { dateOnly, daysBetween, formatRange, todayStr, tripDuration } from "../../lib/dates";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import TripImage from "./TripImage";

export default function TripHero({ trip, onPress }) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const height = Math.round((width - spacing.md * 2) * 0.75);

  const today = todayStr();
  const start = dateOnly(trip.startDate);
  const days = tripDuration(trip);
  const ongoing = trip.status === "ongoing";

  let badge;
  if (ongoing) {
    badge = `ONGOING · DAY ${daysBetween(start, today) + 1} OF ${days}`;
  } else {
    const n = daysBetween(today, start);
    badge = n === 1 ? "NEXT TRIP · TOMORROW" : `NEXT TRIP · IN ${n} DAYS`;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${trip.title}`}
      style={({ pressed }) => ({
        borderRadius: radius.lg, overflow: "hidden", marginBottom: spacing.md, opacity: pressed ? 0.9 : 1,
      })}
    >
      <TripImage trip={trip} iconSize={64} style={{ width: "100%", height }} />

      {/* text on a dark band so it reads on any photo */}
      <View style={{
        position: "absolute", left: 0, right: 0, bottom: 0,
        padding: spacing.md, backgroundColor: "rgba(0,0,0,0.45)",
      }}>
        <View style={{
          alignSelf: "flex-start", backgroundColor: ongoing ? theme.success : theme.primary,
          borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6,
        }}>
          <AppText variant="caption" color="#FFFFFF" style={{ fontWeight: "700" }}>{badge}</AppText>
        </View>
        <AppText variant="display" color="#FFFFFF" numberOfLines={1}>{trip.destination}</AppText>
        <AppText color="#FFFFFF" numberOfLines={1}>{trip.title}</AppText>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
          <Ionicons name="calendar-outline" size={16} color="#FFFFFF" />
          <AppText variant="caption" color="#FFFFFF" style={{ marginLeft: 6 }}>
            {formatRange(trip)} · {days} {days === 1 ? "day" : "days"}
          </AppText>
        </View>
      </View>

      <View style={{
        position: "absolute", top: 12, right: 12, width: 40, height: 40, borderRadius: 20,
        backgroundColor: "rgba(255,255,255,0.92)", alignItems: "center", justifyContent: "center",
      }}>
        <Ionicons name="arrow-forward" size={22} color={theme.primary} />
      </View>
    </Pressable>
  );
}