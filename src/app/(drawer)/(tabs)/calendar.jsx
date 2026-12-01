import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, AppState, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { Calendar } from "react-native-calendars";
import TripCard from "../../../components/trip/TripCard";
import AppText from "../../../components/ui/AppText";
import Card from "../../../components/ui/Card";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { addDays, dateOnly, daysBetween, formatDate, todayStr } from "../../../lib/dates";
import { DAYS_BEFORE, getRemindersOn, syncTripReminders } from "../../../lib/reminders";
import { listMyTrips } from "../../../lib/trips";
import { radius, spacing } from "../../../theme/tokens";

function Legend({ color, label }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginRight: spacing.md }}>
      <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: color, marginRight: 6 }} />
      <AppText variant="caption" color="muted">{label}</AppText>
    </View>
  );
}

export default function CalendarTab() {
  const { user } = useAuth();
  const { theme, isDark } = useTheme();
  const router = useRouter();
  const [trips, setTrips] = useState([]);
  const [selected, setSelected] = useState(todayStr());
  const [remindersOn, setRemindersOn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const list = await listMyTrips(user.$id);
      setTrips(list);
      setRemindersOn(await getRemindersOn());
      syncTripReminders(list).catch(() => {}); // keep reminders in step with trip dates
      setError("");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [user?.$id]);

  // reload when this tab comes into view
  useFocusEffect(useCallback(() => { load(); }, [load]));

  // app lifecycle: reload when the app comes back from the background
  useEffect(() => {
    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") load();
    });
    return () => sub.remove();
  }, [load]);

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const shown = trips.filter((t) => t.status !== "cancelled");
  const tripsOn = (day) => shown.filter((t) => dateOnly(t.startDate) <= day && day <= dateOnly(t.endDate));

  // every day of every trip becomes a colored bar on the calendar
  const marked = useMemo(() => {
    const color = { upcoming: theme.primary, ongoing: theme.success, past: theme.muted };
    const m = {};
    for (const t of shown) {
      const start = dateOnly(t.startDate);
      const n = daysBetween(start, dateOnly(t.endDate));
      for (let i = 0; i <= n; i++) {
        m[addDays(start, i)] = {
          color: color[t.status], textColor: "#FFFFFF", startingDay: i === 0, endingDay: i === n,
        };
      }
    }
    // a soft grey circle on the picked day, if it has no trip
    if (!m[selected]) {
      m[selected] = { color: theme.border, textColor: theme.text, startingDay: true, endingDay: true };
    }
    return m;
  }, [trips, selected, theme]);

  function onDayPress(day) {
    const d = day.dateString;
    setSelected(d);
    const on = tripsOn(d);
    if (on.length === 1) router.push(`/trip/${on[0].$id}`); // one trip that day: open it
  }

  const selectedTrips = tripsOn(selected);
  const comingUp = trips.filter((t) => t.status === "ongoing" || t.status === "upcoming").slice(0, 3);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      {error ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{error}</AppText> : null}

      <Calendar
        key={isDark ? "dark" : "light"} // rebuild the calendar when the theme changes
        current={selected}
        markingType="period"
        markedDates={marked}
        onDayPress={onDayPress}
        enableSwipeMonths
        firstDay={1}
        style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: theme.border, overflow: "hidden", paddingBottom: 6 }}
        theme={{
          calendarBackground: theme.surface,
          dayTextColor: theme.text,
          monthTextColor: theme.text,
          textSectionTitleColor: theme.muted,
          textDisabledColor: theme.border,
          todayTextColor: theme.primary,
          arrowColor: theme.primary,
          textMonthFontWeight: "700",
        }}
      />

      <View style={{ flexDirection: "row", marginTop: spacing.sm, marginBottom: spacing.md }}>
        <Legend color={theme.primary} label="Upcoming" />
        <Legend color={theme.success} label="Ongoing" />
        <Legend color={theme.muted} label="Past" />
      </View>

      <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>{formatDate(selected)}</AppText>
      {selectedTrips.length === 0 ? (
        <AppText color="muted" style={{ marginBottom: spacing.md }}>No trip on this day.</AppText>
      ) : (
        selectedTrips.map((t) => (
          <TripCard key={t.$id} trip={t} onPress={() => router.push(`/trip/${t.$id}`)} />
        ))
      )}

      <AppText variant="subtitle" style={{ marginTop: spacing.md, marginBottom: spacing.sm }}>Coming up</AppText>
      {comingUp.length === 0 ? (
        <AppText color="muted">No upcoming trips. Create one in My Trips.</AppText>
      ) : (
        comingUp.map((t) => (
          <TripCard key={t.$id} trip={t} onPress={() => router.push(`/trip/${t.$id}`)} />
        ))
      )}

      <Card style={{ marginTop: spacing.md }}>
        <AppText style={{ fontWeight: "700" }}>Trip reminders: {remindersOn ? "On" : "Off"}</AppText>
        <AppText variant="caption" color="muted">
          {remindersOn
            ? `You get a notification ${DAYS_BEFORE} days before each trip, at 9:00 AM.`
            : "Turn them on to get a notification before each trip."}
        </AppText>
        <Pressable onPress={() => router.push("/settings")} hitSlop={8} style={{ marginTop: spacing.sm }}>
          <AppText color="primary" style={{ fontWeight: "600" }}>Change in Settings</AppText>
        </Pressable>
      </Card>
    </ScrollView>
  );
}