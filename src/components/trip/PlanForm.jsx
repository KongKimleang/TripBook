import { useState } from "react";
import { ScrollView, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { tripDuration } from "../../lib/dates";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import Input from "../ui/Input";
import TimeField from "../ui/TimeField";
import LocationPicker from "./LocationPicker";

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
  const [pickerOpen, setPickerOpen] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  function onPicked({ latitude, longitude, name }) {
    setCoord({ latitude, longitude });
    if (!placeName.trim() && name) setPlaceName(name.slice(0, 150)); // keep a name the user typed
    setPickerOpen(false);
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

      <Input label="Place name (optional)" value={placeName} onChangeText={setPlaceName}
        placeholder="Angkor Wat" maxLength={150} />

      {coord ? (
        <View pointerEvents="none" style={{ height: 150, borderRadius: radius.md, overflow: "hidden", marginBottom: spacing.sm }}>
          <MapView
            key={`${coord.latitude},${coord.longitude}`}
            style={{ flex: 1 }}
            scrollEnabled={false} zoomEnabled={false} pitchEnabled={false} rotateEnabled={false}
            initialRegion={{ ...coord, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
          >
            <Marker coordinate={coord} />
          </MapView>
        </View>
      ) : null}
      <Button
        title={coord ? "Change place on map" : "Choose place on map"}
        variant="outline"
        onPress={() => setPickerOpen(true)}
      />
      {coord ? (
        <Button title="Remove pin" variant="outline" onPress={() => setCoord(null)} style={{ marginTop: spacing.sm }} />
      ) : null}
      <AppText variant="caption" color="muted" style={{ marginTop: spacing.xs, marginBottom: spacing.md }}>
        Pin the exact spot so members who are behind can open the plan and get directions.
      </AppText>

      {errors.form ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{errors.form}</AppText> : null}
      <Button title={submitLabel} onPress={submit} loading={busy} />

      {pickerOpen ? (
        <LocationPicker
          initial={coord}
          initialLabel={placeName}
          near={trip.destination}
          onConfirm={onPicked}
          onClose={() => setPickerOpen(false)}
        />
      ) : null}
    </View>
  );
}