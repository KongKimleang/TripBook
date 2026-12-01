import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, ScrollView, View } from "react-native";
import TripCard from "../../../components/trip/TripCard";
import AppText from "../../../components/ui/AppText";
import Button from "../../../components/ui/Button";
import Chip from "../../../components/ui/Chip";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { dateOnly, daysBetween, todayStr, tripDuration } from "../../../lib/dates";
import { syncTripReminders } from "../../../lib/reminders";
import { listMyTrips } from "../../../lib/trips";
import { radius, spacing } from "../../../theme/tokens";

const FILTERS = [
  ["all", "All"], ["upcoming", "Upcoming"], ["ongoing", "Ongoing"], ["past", "Past"], ["cancelled", "Cancelled"],
];
const FILTER_KEY = "tripFilter";

function NextTrip({ trip, onPress }) {
  const { theme } = useTheme();
  const today = todayStr();
  const start = dateOnly(trip.startDate);
  let label;
  if (trip.status === "ongoing") {
    label = `Happening now · Day ${daysBetween(start, today) + 1} of ${tripDuration(trip)}`;
  } else {
    const n = daysBetween(today, start);
    label = n === 1 ? "Next trip · Tomorrow" : `Next trip · In ${n} days`;
  }
  return (
    <Pressable onPress={onPress} style={{
      backgroundColor: theme.primary, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md,
    }}>
      <AppText variant="caption" color="#FFFFFF" style={{ opacity: 0.85 }}>{label}</AppText>
      <AppText variant="display" color="#FFFFFF" numberOfLines={1}>{trip.destination}</AppText>
      <AppText color="#FFFFFF" numberOfLines={1}>{trip.title}</AppText>
    </Pressable>
  );
}

export default function Trips() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const [trips, setTrips] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // remember the last chosen filter
  useEffect(() => {
    AsyncStorage.getItem(FILTER_KEY).then((v) => v && setFilter(v)).catch(() => {});
  }, []);

  function chooseFilter(key) {
    setFilter(key);
    AsyncStorage.setItem(FILTER_KEY, key).catch(() => {});
  }

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const list = await listMyTrips(user.$id);
      setTrips(list);
      syncTripReminders(list).catch(() => {}); // keep reminders in step with trip dates
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user?.$id]);

  // reload every time this tab comes into view
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const counts = useMemo(() => {
    const c = { all: trips.length, upcoming: 0, ongoing: 0, past: 0, cancelled: 0 };
    trips.forEach((t) => (c[t.status] += 1));
    return c;
  }, [trips]);

  const visible = filter === "all" ? trips : trips.filter((t) => t.status === filter);
  const featured = trips[0] && (trips[0].status === "ongoing" || trips[0].status === "upcoming") ? trips[0] : null;

  const header = (
    <View>
      {featured ? (
        <NextTrip trip={featured} onPress={() => router.push(`/trip/${featured.$id}`)} />
      ) : !loading ? (
        <View style={{ marginBottom: spacing.md }}>
          <AppText variant="subtitle">No upcoming trips</AppText>
          <AppText color="muted">Tap + to create your trip now and enjoy!</AppText>
        </View>
      ) : null}
      <Button title="Join a trip with code or QR" variant="outline"
        onPress={() => router.push("/trip/join")} style={{ marginBottom: spacing.md }} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        {FILTERS.map(([key, label]) => (
          <Chip key={key} label={`${label} (${counts[key]})`} selected={filter === key} onPress={() => chooseFilter(key)} />
        ))}
      </ScrollView>
      {error ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{error}</AppText> : null}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg }}>
      {loading ? (
        <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />
      ) : (
        <FlatList
          data={visible}
          keyExtractor={(t) => t.$id}
          contentContainerStyle={{ padding: spacing.md, paddingBottom: 100 }}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
          ListHeaderComponent={header}
          ListEmptyComponent={
            <AppText color="muted" style={{ textAlign: "center", marginTop: spacing.lg }}>
              {filter === "all" ? "You have no trips yet." : "No trips in this category."}
            </AppText>
          }
          renderItem={({ item }) => <TripCard trip={item} onPress={() => router.push(`/trip/${item.$id}`)} />}
        />
      )}

      <Pressable
        onPress={() => router.push("/trip/new")}
        accessibilityLabel="Create a trip"
        style={{
          position: "absolute", right: spacing.md, bottom: spacing.md, width: 56, height: 56, borderRadius: 28,
          backgroundColor: theme.primary, alignItems: "center", justifyContent: "center", elevation: 4,
          shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
        }}
      >
        <Ionicons name="add" size={30} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}