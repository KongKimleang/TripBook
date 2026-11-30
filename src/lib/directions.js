import { Alert, Linking } from "react-native";

const google = (lat, lng) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
const apple = (lat, lng) => `https://maps.apple.com/?daddr=${lat},${lng}`;

async function open(url) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert("Could not open maps", "Please try again.");
  }
}

export function getDirections(lat, lng) {
  Alert.alert("Get directions", "Open the route in:", [
    { text: "Google Maps", onPress: () => open(google(lat, lng)) },
    { text: "Apple Maps", onPress: () => open(apple(lat, lng)) },
    { text: "Cancel", style: "cancel" },
  ]);
}