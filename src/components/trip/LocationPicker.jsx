import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, FlatList, Keyboard, Modal, Pressable, TextInput, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";
import { coordsFromText, parseCoords, reverseLabel, searchPlaces } from "../../lib/places";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";
import { DEFAULT_REGION } from "./MapPicker";

const looksLikeLocation = (q) => /^https?:\/\//i.test(q) || !!parseCoords(q);

export default function LocationPicker({ initial, initialLabel, near, onConfirm, onClose }) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const mapRef = useRef(null);
  const [pin, setPin] = useState(initial);
  const [label, setLabel] = useState(initialLabel || "");
  const [center, setCenter] = useState(initial);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [msg, setMsg] = useState("");
  const [satellite, setSatellite] = useState(false);

  // start the map near the trip's destination when there is no pin yet
  useEffect(() => {
    if (initial || !near) return;
    Location.geocodeAsync(near)
      .then((r) => {
        if (!r[0]) return;
        const c = { latitude: r[0].latitude, longitude: r[0].longitude };
        setCenter(c);
        setTimeout(() => mapRef.current?.animateToRegion({ ...c, latitudeDelta: 0.15, longitudeDelta: 0.15 }, 400), 400);
      })
      .catch(() => {});
  }, []);

  async function setPoint(coord, knownLabel) {
    Keyboard.dismiss();
    setPin(coord);
    setResults([]);
    setMsg("");
    mapRef.current?.animateToRegion({ ...coord, latitudeDelta: 0.01, longitudeDelta: 0.01 }, 400);
    if (knownLabel) return setLabel(knownLabel);
    setLabel("");
    setLabel(await reverseLabel(coord));
  }

  async function runSearch(q) {
    setSearching(true);
    setMsg("");
    try {
      const r = await searchPlaces(q, pin || center);
      setResults(r);
      if (r.length === 0) setMsg("Nothing found. Check the spelling, tap the map, or paste a Google Maps link.");
    } catch {
      setMsg("Search is not available right now. Tap the map or paste a Google Maps link.");
    }
    setSearching(false);
  }

  // search while typing, after a short pause
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3 || looksLikeLocation(q)) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => runSearch(q), 500);
    return () => clearTimeout(t);
  }, [query]);

  async function submit() {
    const q = query.trim();
    if (!q) return;
    setSearching(true);
    const c = await coordsFromText(q);
    setSearching(false);
    if (c) return setPoint(c);
    runSearch(q);
  }

  // check first, ask once, then respect the answer
  async function useMyLocation() {
    setMsg("");
    let perm = await Location.getForegroundPermissionsAsync();
    if (!perm.granted) {
      if (!perm.canAskAgain) return setMsg("Location is off for TripBook. Turn it on in Settings, or search for the place.");
      perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) return setMsg("Location was not allowed. You can still search or tap the map.");
    }
    try {
      const p = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setPoint({ latitude: p.coords.latitude, longitude: p.coords.longitude });
    } catch {
      setMsg("Could not get your location. Try again outdoors.");
    }
  }

  const region = pin
    ? { ...pin, latitudeDelta: 0.01, longitudeDelta: 0.01 }
    : center
    ? { ...center, latitudeDelta: 0.15, longitudeDelta: 0.15 }
    : DEFAULT_REGION;

  const card = {
    backgroundColor: theme.surface, borderRadius: radius.md, borderWidth: 1, borderColor: theme.border,
  };

  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: theme.bg }}>
        <MapView
          ref={mapRef}
          style={{ flex: 1 }}
          mapType={satellite ? "hybrid" : "standard"}
          initialRegion={region}
          onPress={(e) => setPoint(e.nativeEvent.coordinate)}
        >
          {pin ? <Marker coordinate={pin} draggable onDragEnd={(e) => setPoint(e.nativeEvent.coordinate)} /> : null}
        </MapView>

        {/* search */}
        <View style={{ position: "absolute", top: insets.top + 8, left: 12, right: 12 }}>
          <View style={[card, { flexDirection: "row", alignItems: "center", paddingHorizontal: 6 }]}>
            <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close" style={{ padding: 8 }}>
              <Ionicons name="close" size={24} color={theme.text} />
            </Pressable>
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={submit}
              returnKeyType="search"
              placeholder="Search a place, or paste a Google Maps link"
              placeholderTextColor={theme.muted}
              autoCorrect={false}
              autoCapitalize="none"
              style={{ flex: 1, minHeight: 48, color: theme.text, fontSize: 16 }}
            />
            {searching ? <ActivityIndicator color={theme.primary} style={{ marginRight: 8 }} /> : null}
          </View>

          {results.length > 0 ? (
            <View style={[card, { marginTop: 6, maxHeight: 260 }]}>
              <FlatList
                data={results}
                keyExtractor={(r) => r.id}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => (
                  <Pressable
                    onPress={() => setPoint({ latitude: item.latitude, longitude: item.longitude }, item.label)}
                    style={{ flexDirection: "row", alignItems: "center", padding: 12 }}
                  >
                    <Ionicons name="location-outline" size={20} color={theme.primary} />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <AppText style={{ fontWeight: "600" }} numberOfLines={1}>{item.name}</AppText>
                      <AppText variant="caption" color="muted" numberOfLines={2}>{item.label}</AppText>
                    </View>
                  </Pressable>
                )}
              />
            </View>
          ) : null}

          {msg ? (
            <View style={[card, { marginTop: 6, padding: 12 }]}>
              <AppText variant="caption">{msg}</AppText>
            </View>
          ) : null}
        </View>

        {/* confirm card */}
        <View style={[card, { position: "absolute", left: 12, right: 12, bottom: insets.bottom + 12, padding: spacing.md }]}>
          {pin ? (
            <View style={{ marginBottom: spacing.sm }}>
              <AppText style={{ fontWeight: "700" }} numberOfLines={2}>{label || "Pinned location"}</AppText>
              <AppText variant="caption" color="muted">{pin.latitude.toFixed(5)}, {pin.longitude.toFixed(5)}</AppText>
            </View>
          ) : (
            <AppText color="muted" style={{ marginBottom: spacing.sm }}>
              Search above, tap the map, or use your location. Drag the pin to adjust it.
            </AppText>
          )}
          <View style={{ flexDirection: "row", marginBottom: spacing.sm }}>
            <Button title="My location" variant="outline" onPress={useMyLocation} style={{ flex: 1, marginRight: spacing.sm }} />
            <Button title={satellite ? "Map view" : "Satellite"} variant="outline" onPress={() => setSatellite((s) => !s)} style={{ flex: 1 }} />
          </View>
          <Button
            title="Use this location"
            disabled={!pin}
            onPress={() => onConfirm({ latitude: pin.latitude, longitude: pin.longitude, name: label })}
          />
        </View>
      </View>
    </Modal>
  );
}