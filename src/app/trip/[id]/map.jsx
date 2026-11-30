import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { DEFAULT_REGION } from "../../../components/trip/MapPicker";
import AppText from "../../../components/ui/AppText";
import Button from "../../../components/ui/Button";
import { useTheme } from "../../../context/ThemeContext";
import { formatTime } from "../../../lib/dates";
import { getDirections } from "../../../lib/directions";
import { listPlans } from "../../../lib/plans";
import { radius, spacing } from "../../../theme/tokens";

export default function TripMap() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { theme } = useTheme();
  const ref = useRef(null);
  const [plans, setPlans] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useFocusEffect(
    useCallback(() => {
      listPlans(id).then(setPlans).catch(() => {});
    }, [id])
  );

  const pinned = plans.filter((p) => p.latitude != null && p.longitude != null);
  const selected = pinned.find((p) => p.$id === selectedId);

  function fit() {
    if (pinned.length === 0) return;
    ref.current?.fitToCoordinates(
      pinned.map((p) => ({ latitude: p.latitude, longitude: p.longitude })),
      { edgePadding: { top: 80, right: 60, bottom: 200, left: 60 }, animated: true }
    );
  }
  useEffect(fit, [pinned.length]);

  const card = {
    position: "absolute", left: spacing.md, right: spacing.md, bottom: spacing.lg, padding: spacing.md,
    borderRadius: radius.lg, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
  };

  return (
    <View style={{ flex: 1 }}>
      <Stack.Screen options={{ title: "Trip map" }} />
      <MapView ref={ref} style={{ flex: 1 }} initialRegion={DEFAULT_REGION} onMapReady={fit} onPress={() => setSelectedId(null)}>
        {pinned.map((p) => (
          <Marker
            key={p.$id}
            coordinate={{ latitude: p.latitude, longitude: p.longitude }}
            pinColor={theme.primary}
            onPress={(e) => {
              e.stopPropagation();
              setSelectedId(p.$id);
            }}
          />
        ))}
      </MapView>

      {selected ? (
        <View style={card}>
          <AppText variant="caption" color="primary" style={{ fontWeight: "700" }}>
            Day {selected.day} · {formatTime(selected.time)}
          </AppText>
          <AppText variant="subtitle">{selected.title}</AppText>
          {selected.placeName ? <AppText color="muted">{selected.placeName}</AppText> : null}
          <View style={{ flexDirection: "row", marginTop: spacing.md }}>
            <Button title="Get directions" onPress={() => getDirections(selected.latitude, selected.longitude)}
              style={{ flex: 1, marginRight: spacing.sm }} />
            <Button title="Open plan" variant="outline" onPress={() => router.push(`/trip/${id}/plan/${selected.$id}`)}
              style={{ flex: 1 }} />
          </View>
        </View>
      ) : pinned.length === 0 ? (
        <View style={card}>
          <AppText>No places pinned yet. Pin a place when you add a plan, and it shows up here.</AppText>
        </View>
      ) : (
        <View style={card}>
          <AppText color="muted">Tap a pin to see the plan and get directions.</AppText>
        </View>
      )}
    </View>
  );
}