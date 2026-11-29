import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image, Pressable, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { dateOnly, todayStr, toIso } from "../../lib/dates";
import { imageUrl, uploadImage } from "../../lib/files";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";
import DateField from "../ui/DateField";
import Input from "../ui/Input";

export default function TripForm({ initial, submitLabel, onSubmit }) {
  const { theme } = useTheme();
  const [title, setTitle] = useState(initial?.title ?? "");
  const [fromPlace, setFromPlace] = useState(initial?.fromPlace ?? "");
  const [destination, setDestination] = useState(initial?.destination ?? "");
  const [start, setStart] = useState(initial ? dateOnly(initial.startDate) : todayStr());
  const [end, setEnd] = useState(initial ? dateOnly(initial.endDate) : todayStr());
  const [note, setNote] = useState(initial?.note ?? "");
  const [picked, setPicked] = useState(null); // a newly chosen image
  const [removeCover, setRemoveCover] = useState(false);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const existing = !removeCover && initial?.coverFileId ? imageUrl(initial.coverFileId) : null;
  const preview = picked?.uri ?? existing;

  async function pickImage() {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"], allowsEditing: true, aspect: [16, 9], quality: 0.6,
    });
    if (!res.canceled) {
      setPicked(res.assets[0]);
      setRemoveCover(false);
    }
  }

  function removePhoto() {
    if (picked) setPicked(null);
    else setRemoveCover(true);
  }

  function changeStart(s) {
    setStart(s);
    if (end < s) setEnd(s);
  }

  async function submit() {
    const e = {};
    if (!title.trim()) e.title = "Give the trip a name.";
    if (!fromPlace.trim()) e.fromPlace = "Where does the trip start?";
    if (!destination.trim()) e.destination = "Where are you going?";
    if (end < start) e.end = "The end date must be on or after the start date.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      let coverFileId = removeCover ? null : initial?.coverFileId ?? null;
      if (picked) coverFileId = await uploadImage(picked);
      await onSubmit({
        title: title.trim(),
        fromPlace: fromPlace.trim(),
        destination: destination.trim(),
        startDate: toIso(start),
        endDate: toIso(end),
        note: note.trim(),
        coverFileId,
      });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  }

  return (
    <View>
      <Input label="Trip name" value={title} onChangeText={setTitle} error={errors.title}
        placeholder="My vacation day" maxLength={100} />
      <Input label="From" value={fromPlace} onChangeText={setFromPlace} error={errors.fromPlace}
        placeholder="Phnom Penh" maxLength={100} />
      <Input label="Destination" value={destination} onChangeText={setDestination} error={errors.destination}
        placeholder="Siem Reap" maxLength={100} />
      <DateField label="Start date" value={start} onChange={changeStart} />
      <DateField label="End date" value={end} onChange={setEnd} />
      {errors.end ? <AppText variant="caption" color="danger" style={{ marginTop: -8, marginBottom: spacing.md }}>{errors.end}</AppText> : null}
      <Input label="Note (optional)" value={note} onChangeText={setNote} multiline maxLength={500}
        placeholder="Anything the group should know" style={{ minHeight: 90, textAlignVertical: "top", paddingTop: 12 }} />

      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.xs }}>Cover photo (optional)</AppText>
      {preview ? (
        <Image source={{ uri: preview }} style={{ width: "100%", height: 160, borderRadius: radius.md, marginBottom: spacing.sm }} />
      ) : (
        <Pressable onPress={pickImage} style={{
          height: 120, borderRadius: radius.md, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.border,
          alignItems: "center", justifyContent: "center", marginBottom: spacing.sm,
        }}>
          <Ionicons name="image-outline" size={28} color={theme.muted} />
          <AppText color="muted">Add a cover photo</AppText>
        </Pressable>
      )}
      {preview ? (
        <View style={{ flexDirection: "row", marginBottom: spacing.md }}>
          <Button title="Change photo" variant="outline" onPress={pickImage} style={{ flex: 1, marginRight: spacing.sm }} />
          <Button title="Remove" variant="outline" onPress={removePhoto} style={{ flex: 1 }} />
        </View>
      ) : null}

      {errors.form ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{errors.form}</AppText> : null}
      <Button title={submitLabel} onPress={submit} loading={busy} />
    </View>
  );
}