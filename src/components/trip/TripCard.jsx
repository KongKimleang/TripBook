import { View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { STATUS_LABEL, formatRange, tripDuration } from "../../lib/dates";
import { radius } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Card from "../ui/Card";
import TripImage from "./TripImage";

export function StatusBadge({ status }) {
  const { theme } = useTheme();
  const bg = { upcoming: theme.primary, ongoing: theme.success, past: theme.muted, cancelled: theme.danger }[status];
  return (
    <View style={{ backgroundColor: bg, borderRadius: radius.pill, paddingHorizontal: 10, paddingVertical: 4 }}>
      <AppText variant="caption" color="#FFFFFF" style={{ fontWeight: "700" }}>{STATUS_LABEL[status]}</AppText>
    </View>
  );
}

export default function TripCard({ trip, onPress }) {
  const days = tripDuration(trip);
  return (
    <Card onPress={onPress} style={{ padding: 12 }}>
      <View style={{ flexDirection: "row" }}>
        <TripImage trip={trip} style={{ width: 88, height: 88, borderRadius: radius.md }} />
        <View style={{ flex: 1, marginLeft: 12, justifyContent: "space-between" }}>
          <View>
            <AppText variant="title" numberOfLines={1}>{trip.destination}</AppText>
            <AppText color="muted" numberOfLines={1}>{trip.title}</AppText>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <AppText variant="caption" color="muted" numberOfLines={1} style={{ flex: 1, marginRight: 8 }}>
              {formatRange(trip)} · {days}d
            </AppText>
            <StatusBadge status={trip.status} />
          </View>
        </View>
      </View>
    </Card>
  );
}