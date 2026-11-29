import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import TripForm from "../../../components/trip/TripForm";
import AppText from "../../../components/ui/AppText";
import Screen from "../../../components/ui/Screen";
import { useAuth } from "../../../context/AuthContext";
import { deleteFile } from "../../../lib/files";
import { deleteTrip, getTrip, updateTrip } from "../../../lib/trips";
import { spacing } from "../../../theme/tokens";

export default function EditTrip() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getTrip(id).then(setTrip).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Screen><AppText color="danger">{error}</AppText></Screen>;
  if (!trip) return <ActivityIndicator style={{ marginTop: 40 }} />;

  if (trip.ownerId !== user?.$id) {
    return (
      <Screen>
        <Stack.Screen options={{ title: "Edit trip" }} />
        <AppText>Only the organizer can edit this trip.</AppText>
      </Screen>
    );
  }

  async function onSubmit(data) {
    await updateTrip(id, data);
    if (trip.coverFileId && trip.coverFileId !== data.coverFileId) {
      deleteFile(trip.coverFileId).catch(() => {}); // remove the replaced cover
    }
    router.back();
  }

  async function toggleCancelled() {
    try {
      await updateTrip(id, { cancelled: !trip.cancelled });
      router.back();
    } catch (e) {
      Alert.alert("Could not update", e.message);
    }
  }

  function confirmDelete() {
    Alert.alert("Delete this trip?", "This removes the trip, its plans, spending, and photos for everyone.", [
      { text: "Cancel", style: "cancel" },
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
    <Screen scroll>
      <Stack.Screen options={{ title: "Edit trip" }} />
      <TripForm initial={trip} submitLabel="Save changes" onSubmit={onSubmit} />
      <View style={{ marginTop: spacing.lg }}>
      </View>
    </Screen>
  );
}