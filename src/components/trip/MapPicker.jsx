import { useEffect, useRef } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { radius } from "../../theme/tokens";

export const DEFAULT_REGION = { latitude: 11.5564, longitude: 104.9282, latitudeDelta: 8, longitudeDelta: 8 };

export default function MapPicker({ value, onChange, height = 220 }) {
  const ref = useRef(null);

  // move the map when the pin changes (for example after a search)
  useEffect(() => {
    if (value) ref.current?.animateToRegion({ ...value, latitudeDelta: 0.02, longitudeDelta: 0.02 }, 400);
  }, [value?.latitude, value?.longitude]);

  return (
    <View style={{ height, borderRadius: radius.md, overflow: "hidden" }}>
      <MapView
        ref={ref}
        style={{ flex: 1 }}
        initialRegion={value ? { ...value, latitudeDelta: 0.02, longitudeDelta: 0.02 } : DEFAULT_REGION}
        onPress={(e) => onChange(e.nativeEvent.coordinate)}
      >
        {value ? <Marker coordinate={value} draggable onDragEnd={(e) => onChange(e.nativeEvent.coordinate)} /> : null}
      </MapView>
    </View>
  );
}