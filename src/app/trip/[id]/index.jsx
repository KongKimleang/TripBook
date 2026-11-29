import { Ionicons } from "@expo/vector-icons";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, useWindowDimensions, View } from "react-native";
import { StatusBadge } from "../../../components/trip/TripCard";
import TripImage from "../../../components/trip/TripImage";
import AppText from "../../../components/ui/AppText";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { formatRange, tripDuration } from "../../../lib/dates";
import { money } from "../../../lib/money";
import { deleteTrip, getTripDetail, updateTrip } from "../../../lib/trips";
import { radius, spacing } from "../../../theme/tokens";

function ActionButton({ icon, label, color, onPress }) {
  const { theme } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        flex: 1, minHeight: 64, marginHorizontal: 4, borderRadius: radius.md, borderWidth: 1,
        borderColor: theme.border, backgroundColor: theme.surface, alignItems: "center",
        justifyContent: "center", opacity: pressed ? 0.7 : 1,
      })}
    >
      <Ionicons name={icon} size={24} color={color} />
      <AppText variant="caption" style={{ color, fontWeight: "600", marginTop: 2 }}>{label}</AppText>
    </Pressable>
  );
}

export default function TripDetail() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setTrip(await getTripDetail(id));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  // reload whenever this screen comes back into view (for example after editing)
  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (error) return <View style={{ flex: 1, padding: spacing.md }}><AppText color="danger">{error}</AppText></View>;
  if (!trip) return <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />;

  const isOrganizer = trip.ownerId === user?.$id;
  const days = tripDuration(trip);

  async function setCancelled(value) {
    try {
      await updateTrip(id, { cancelled: value });
      load();
    } catch (e) {
      Alert.alert("Could not update", e.message);
    }
  }

  function confirmCancel() {
    Alert.alert("Cancel this trip?", "You can restore it later, or change the dates to bring it back.", [
      { text: "Keep trip", style: "cancel" },
      { text: "Cancel trip", style: "destructive", onPress: () => setCancelled(true) },
    ]);
  }

  function confirmDelete() {
    Alert.alert("Delete this trip?", "This removes the trip, its plans, spending, and photos for everyone.", [
      { text: "Keep trip", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          try {
            await deleteTrip(trip);
            router.replace("/trips");
          } catch (e) {
            Alert.alert("Could not delete", e.message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ paddingBottom: spacing.xl }}>
      <Stack.Screen options={{ title: "Trip details" }} />

      {/* square cover */}
      <TripImage trip={trip} iconSize={64} style={{ width, height: width * 0.75 }} />

      {/* profile-style card overlapping the cover */}
      <View style={{
        marginTop: -56, marginHorizontal: spacing.lg, padding: spacing.md, borderRadius: radius.lg,
        backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border, 
        shadowColor: "#000", shadowOpacity: 0.18, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 5,
      }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between" }}>
          <AppText variant="title" style={{ flex: 1, marginRight: spacing.sm }}>{trip.title}</AppText>
          <StatusBadge status={trip.status} />
        </View>

        <View style={{ flexDirection: "row", marginTop: spacing.sm }}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
              <Ionicons name="location-outline" size={18} color={theme.primary} />
              <AppText style={{ marginLeft: 6, flex: 1 }}>{trip.fromPlace} → {trip.destination}</AppText>
            </View>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Ionicons name="calendar-outline" size={18} color={theme.primary} />
              <AppText color="muted" style={{ marginLeft: 6, flex: 1 }}>
                {formatRange(trip)} · {days} {days === 1 ? "day" : "days"}
              </AppText>
            </View>
          </View>

          <Pressable
            onPress={() => router.push(`/trip/${id}/budget`)}
            accessibilityLabel="Open budget"
            style={({ pressed }) => ({
              minWidth: 96, borderRadius: radius.md, padding: spacing.sm, backgroundColor: theme.bg,
              borderWidth: 1, borderColor: theme.border, justifyContent: "center", opacity: pressed ? 0.7 : 1,
            })}
          >
            <AppText variant="caption" color="muted">Spent</AppText>
            <AppText variant="subtitle" color="primary" style={{ fontWeight: "800" }}>{money(trip.spent)}</AppText>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <AppText variant="caption" color="primary">Budget</AppText>
              <Ionicons name="chevron-forward" size={14} color={theme.primary} />
            </View>
          </Pressable>
        </View>
      </View>

      {/* organizer actions: edit, cancel or restore, delete */}
      {isOrganizer ? (
        <View style={{ flexDirection: "row", marginTop: spacing.md, marginHorizontal: spacing.lg - 4 }}>
          <ActionButton icon="create-outline" label="Edit" color={theme.primary} onPress={() => router.push(`/trip/${id}/edit`)} />
          {trip.cancelled ? (
            <ActionButton icon="refresh-outline" label="Restore" color={theme.success} onPress={() => setCancelled(false)} />
          ) : trip.status !== "cancelled" ? (
            <ActionButton icon="close-circle-outline" label="Cancel" color={theme.muted} onPress={confirmCancel} />
          ) : null}
          <ActionButton icon="trash-outline" label="Delete" color={theme.danger} onPress={confirmDelete} />
        </View>
      ) : null}

      {trip.note ? (
        <View style={{ marginTop: spacing.md, marginHorizontal: spacing.lg }}>
          <AppText variant="caption" color="muted">NOTE</AppText>
          <AppText>{trip.note}</AppText>
        </View>
      ) : null}

      <AppText variant="caption" color="muted" style={{ margin: spacing.lg }}>
        Invite, members, and day plans are added in the next phases.
      </AppText>
    </ScrollView>
  );
}