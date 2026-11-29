import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { DEFAULT_REGION } from "../../../components/trip/MapPicker";
import AppText from "../../../components/ui/AppText";
import { useTheme } from "../../../context/ThemeContext";
import { formatTime } from "../../../lib/dates";
import { listPlans } from "../../../lib/plans";
import { radius, spacing } from "../../../theme/tokens";

export default function TripMap() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const ref = useRef(null);
  const [plans, setPlans] = useState([]);

  useFocusEffect(
    useCallback(() => {
      listPlans(id).then(setPlans).catch(() => {});
    }, [id])
  );

  const pinned = plans.filter((p) => p.latitude != null && p.longitude != null);

  function fit() {
    if (pinned.length === 0) return;
    ref.current?.fitToCoordinates(
      pinned.map((p) => ({ latitude: p.latitude, longitude: p.longitude })),
      { edgePadding: { top: 80, right: 60, bottom: 80, left: 60 }, animated: true }
    );
  }
  useEffect(fit, [pinned.length]);

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: "Trip map" }} />
      <MapView ref={ref} style={{ flex: 1 }} initialRegion={DEFAULT_REGION} onMapReady={fit}>
        {pinned.map((p) => (
          <Marker
            key={p.$id}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            title={p.title}
            description={`Day ${p.day} · ${formatTime(p.time)}`}
            onCalloutPress={() => router.push(`/trip/${id}/plan/${p.$id}`)}
          />
        ))}
      </MapView>
      {pinned.length === 0 ? (
        <View style={{
          position: "absolute", left: spacing.md, right: spacing.md, bottom: spacing.lg, padding: spacing.md,
          borderRadius: radius.md, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
        }}>
          <AppText>No places pinned yet. Add a place when you create a plan, and it shows up here.</AppText>
        </View>
      ) : null}
    </View>
  );
}