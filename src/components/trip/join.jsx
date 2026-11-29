import { CameraView, useCameraPermissions } from "expo-camera";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { Linking, StyleSheet, View } from "react-native";
import AppText from "../../components/ui/AppText";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Screen from "../../components/ui/Screen";
import { useAuth } from "../../context/AuthContext";
import { joinTripByCode, QR_PREFIX } from "../../lib/members";
import { radius, spacing } from "../../theme/tokens";

export default function Join() {
  const { user } = useAuth();
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [code, setCode] = useState("");
  const [scanning, setScanning] = useState(false);
  const [denied, setDenied] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const handled = useRef(false);

  async function join(raw) {
    setError("");
    setBusy(true);
    try {
      const trip = await joinTripByCode(user, raw);
      router.replace(`/trip/${trip.$id}`);
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  async function startScan() {
    setError("");
    // 1. check first
    if (permission?.granted) return openScanner();
    // 3. respect the answer: if the user blocked it, do not ask again
    if (permission && !permission.canAskAgain) return setDenied(true);
    // 2. ask once
    const res = await requestPermission();
    if (res.granted) openScanner();
    else setDenied(true);
  }

  function openScanner() {
    handled.current = false;
    setDenied(false);
    setScanning(true);
  }

  function onScanned({ data }) {
    if (handled.current) return; // the scanner fires many times per second
    handled.current = true;
    setScanning(false);
    if (!String(data).toUpperCase().startsWith(QR_PREFIX)) {
      setError("That is not a TripBook invite QR code.");
      return;
    }
    join(data);
  }

  if (scanning) {
    return (
      <View style={{ flex: 1, backgroundColor: "#000" }}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
          onBarcodeScanned={onScanned}
        />
        <View style={{ position: "absolute", top: "30%", alignSelf: "center", width: 240, height: 240,
          borderWidth: 3, borderColor: "#FFFFFF", borderRadius: radius.lg }} />
        <AppText color="#FFFFFF" style={{ position: "absolute", top: "20%", alignSelf: "center" }}>
          Point the camera at the invite QR code
        </AppText>
        <View style={{ position: "absolute", bottom: 40, left: spacing.md, right: spacing.md }}>
          <Button title="Cancel" variant="outline" onPress={() => setScanning(false)}
            style={{ backgroundColor: "#FFFFFF", borderColor: "#FFFFFF" }} />
        </View>
      </View>
    );
  }

  return (
    <Screen scroll>
      <AppText variant="title">Join a trip</AppText>
      <AppText color="muted" style={{ marginBottom: spacing.lg }}>
        Ask the organizer for the 6-character code or the QR code on their trip page.
      </AppText>

      <Input label="Invite code" value={code} onChangeText={setCode} placeholder="ABC123"
        autoCapitalize="characters" autoCorrect={false} maxLength={15} />
      {error ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{error}</AppText> : null}
      <Button title="Join trip" onPress={() => join(code)} loading={busy} />

      <View style={{ height: spacing.md }} />
      <Button title="Scan QR code" variant="outline" onPress={startScan} disabled={busy} />

      {denied ? (
        <View style={{ marginTop: spacing.md }}>
          <AppText color="muted">
            The camera is off for TripBook, so scanning is not available. You can still type the code above.
          </AppText>
          {permission && !permission.canAskAgain ? (
            <Button title="Open settings" variant="outline" onPress={() => Linking.openSettings()} style={{ marginTop: spacing.sm }} />
          ) : null}
        </View>
      ) : null}
    </Screen>
  );
}