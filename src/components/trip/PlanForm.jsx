import * as Location from "expo-location";
import { useState } from "react";
import { ScrollView, View } from "react-native";
import { tripDuration } from "../../lib/dates";
import { spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import Input from "../ui/Input";
import TimeField from "../ui/TimeField";
import MapPicker from "./MapPicker";

export default function PlanForm({ trip, initial, defaultDay = 1, submitLabel, onSubmit }) {
  const days = tripDuration(trip);
  const [day, setDay] = useState(initial?.day ?? defaultDay);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [time, setTime] = useState(initial?.time ?? "09:00");
  const [note, setNote] = useState(initial?.note ?? "");
  const [placeName, setPlaceName] = useState(initial?.placeName ?? "");
  const [coord, setCoord] = useState(
    initial?.latitude != null ? { latitude: initial.latitude, longitude: initial.longitude } : null
  );
  const [mapMsg, setMapMsg] = useState("");
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  async function findOnMap() {
    setMapMsg("");
    const q = placeName.trim();
    if (!q) return setMapMsg("Type a place name first.");
    try {
      const r = await Location.geocodeAsync(`${q}, ${trip.destination}`);
      if (r.length === 0) return setMapMsg("Place not found. Tap the map to drop a pin instead.");
      setCoord({ latitude: r[0].latitude, longitude: r[0].longitude });
    } catch {
      setMapMsg("Search is not available right now. Tap the map to drop a pin.");
    }
  }

  async function submit() {
    const e = {};
    if (!title.trim()) e.title = "What is the activity?";
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      await onSubmit({
        day,
        title: title.trim(),
        time,
        note: note.trim(),
        placeName: placeName.trim(),
        latitude: coord ? coord.latitude : null,
        longitude: coord ? coord.longitude : null,
      });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  }

  return (
    <View>
      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.xs }}>Day</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        {Array.from({ length: days }, (_, i) => i + 1).map((n) => (
          <Chip key={n} label={`Day ${n}`} selected={day === n} onPress={() => setDay(n)} />
        ))}
      </ScrollView>

      <Input label="Activity" value={title} onChangeText={setTitle} error={errors.title}
        placeholder="Depart, arrive at hotel, sunrise..." maxLength={150} />
      <TimeField label="Time" value={time} onChange={setTime} />
      <Input label="Note (optional)" value={note} onChangeText={setNote} multiline maxLength={500}
        placeholder="Tickets, meeting point, tips"
        style={{ minHeight: 80, textAlignVertical: "top", paddingTop: 12 }} />

      <Input label="Place (optional)" value={placeName} onChangeText={setPlaceName}
        placeholder="Angkor Wat" maxLength={150} />
      <Button title="Find on map" variant="outline" onPress={findOnMap} />
      {mapMsg ? <AppText variant="caption" color="muted" style={{ marginTop: spacing.xs }}>{mapMsg}</AppText> : null}

      <View style={{ marginTop: spacing.sm }}>
        <MapPicker value={coord} onChange={setCoord} />
      </View>
      <AppText variant="caption" color="muted" style={{ marginVertical: spacing.xs }}>
        Tap the map to drop a pin, or drag the pin to adjust it.
      </AppText>
      {coord ? <Button title="Remove pin" variant="outline" onPress={() => setCoord(null)} style={{ marginBottom: spacing.md }} /> : null}

      {errors.form ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{errors.form}</AppText> : null}
      <Button title={submitLabel} onPress={submit} loading={busy} style={{ marginTop: spacing.sm }} />
    </View>
  );
}