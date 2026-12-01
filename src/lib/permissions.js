import { Alert, Linking } from "react-native";

// check first, ask once, then respect the answer
// returns "granted", "denied" (said no just now), or "blocked" (said no before, iOS won't ask again)
export async function askPermission(getFn, requestFn) {
  let p = await getFn();
  if (p.granted) return "granted";
  if (!p.canAskAgain) return "blocked";
  p = await requestFn();
  return p.granted ? "granted" : "denied";
}

// shown only when the user blocked it earlier, so we point them to Settings instead of asking again
export function explainBlocked(what) {
  Alert.alert(`${what} is off`, `Turn on ${what.toLowerCase()} for this app in Settings to use this.`, [
    { text: "Not now", style: "cancel" },
    { text: "Open settings", onPress: () => Linking.openSettings() },
  ]);
}