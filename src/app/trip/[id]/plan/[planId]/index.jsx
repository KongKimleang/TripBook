import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import PhotoGrid from "../../../../../components/trip/PhotoGrid";
import PhotoViewer from "../../../../../components/trip/PhotoViewer";
import AppText from "../../../../../components/ui/AppText";
import Button from "../../../../../components/ui/Button";
import Card from "../../../../../components/ui/Card";
import Input from "../../../../../components/ui/Input";
import SwipeDelete from "../../../../../components/ui/SwipeDelete";
import { useAuth } from "../../../../../context/AuthContext";
import { useTheme } from "../../../../../context/ThemeContext";
import { addDays, dateOnly, formatDate, formatTime } from "../../../../../lib/dates";
import { getDirections } from "../../../../../lib/directions";
import { listMembers } from "../../../../../lib/members";
import { money } from "../../../../../lib/money";
import { askPermission, explainBlocked } from "../../../../../lib/permissions";
import { addPhoto, canDeletePhoto, currentCoords, deletePhoto, gpsFromExif, listPlanPhotos, } from "../../../../../lib/photos";
import { addLog, deleteLog, deletePlan, getPlan, listLogs } from "../../../../../lib/plans";
import { canEditSpending, deleteSpending, listSpendings } from "../../../../../lib/spendings";
import { getTrip } from "../../../../../lib/trips";
import { radius, spacing } from "../../../../../theme/tokens";

export default function PlanDetail() {
  const { id, planId } = useLocalSearchParams();
  const { user } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [plan, setPlan] = useState(null);
  const [logs, setLogs] = useState([]);
  const [members, setMembers] = useState([]);
  const [spendings, setSpendings] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState([]);
  const [viewing, setViewing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [photoMsg, setPhotoMsg] = useState("");

  const spent = spendings.reduce((n, s) => n + (s.amount || 0), 0);

  const load = useCallback(async () => {
    try {
      const [t, p, l, sp, m, ph] = await Promise.all([
        getTrip(id), getPlan(planId), listLogs(planId), listSpendings(id), listMembers(id), listPlanPhotos(planId),
      ]);
      setTrip(t); setPlan(p); setLogs(l); setMembers(m); setPhotos(ph);
      setSpendings(sp.filter((s) => s.planId === planId));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [id, planId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  if (error) return <View style={{ flex: 1, padding: spacing.md }}><AppText color="danger">{error}</AppText></View>;
  if (!plan || !trip) return <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />;

  const isOrganizer = trip.ownerId === user?.$id;
  const canEdit = isOrganizer || plan.createdBy === user?.$id;
  const date = formatDate(addDays(dateOnly(trip.startDate), plan.day - 1));
  const hasPin = plan.latitude != null && plan.longitude != null;
  const nameOf = (uid) => members.find((m) => m.userId === uid)?.name ?? "Former member";

  async function postLog() {
    const t = text.trim();
    if (!t) return;
    try {
      await addLog(user, plan, t);
      setText("");
      setLogs(await listLogs(planId));
    } catch (e) {
      Alert.alert("Could not add note", e.message);
    }
  }

  async function removeLog(logId) {
    try {
      await deleteLog(logId);
      setLogs((prev) => prev.filter((l) => l.$id !== logId));
    } catch (e) {
      Alert.alert("Could not delete", e.message);
    }
  }

  function confirmDeleteSpending(s) {
    Alert.alert("Delete this spending?", `${s.title} (${money(s.amount)}) is removed from the budget.`, [
      { text: "Keep it", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          try {
            await deleteSpending(s.$id);
            setSpendings((prev) => prev.filter((x) => x.$id !== s.$id));
          } catch (e) {
            Alert.alert("Could not delete", e.message);
          }
        },
      },
    ]);
  }

  function confirmDelete() {
    Alert.alert("Delete this plan?", "Its notes and photos are removed. Spending recorded for it is kept as outside the plan.", [
      { text: "Keep plan", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          try {
            await deletePlan(plan);
            router.back();
          } catch (e) {
            Alert.alert("Could not delete", e.message);
          }
        },
      },
    ]);
  }

  async function takePhoto() {
    const cam = await askPermission(ImagePicker.getCameraPermissionsAsync, ImagePicker.requestCameraPermissionsAsync);
    if (cam === "blocked") return explainBlocked("Camera");
    if (cam !== "granted") return Alert.alert("Camera not allowed", "You can still choose a photo from your library.");
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 });
    if (res.canceled) return;
    // taken here and now, so the phone's current location is the photo's location
    setUploading(true); // show the spinner while we read the location
    const coords = await currentCoords();
    savePhoto(res.assets[0], coords);
  }

  async function pickPhoto() {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1, exif: true });
    if (res.canceled) return;
    savePhoto(res.assets[0], gpsFromExif(res.assets[0].exif));
  }

  async function savePhoto(asset, coords) {
    setUploading(true);
    setPhotoMsg("");
    try {
      await addPhoto(user, plan, asset, coords);
      setPhotos(await listPlanPhotos(planId));
      if (!coords) setPhotoMsg("Saved without a location. The photo had no GPS data, or location is off.");
    } catch (e) {
      Alert.alert("Could not upload photo", e.message);
    }
    setUploading(false);
  }

  function confirmDeletePhoto(photo) {
    Alert.alert("Delete this photo?", "It is removed for everyone in the trip.", [
      { text: "Keep it", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          try {
            await deletePhoto(photo);
            setViewing(null);
            setPhotos((prev) => prev.filter((x) => x.$id !== photo.$id));
          } catch (e) {
            Alert.alert("Could not delete", e.message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }} contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
      keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: "Plan" }} />

      <Card>
        <AppText variant="title">{plan.title}</AppText>
        <AppText color="primary" style={{ fontWeight: "700", marginTop: 4 }}>
          Day {plan.day} · {date} · {formatTime(plan.time)}
        </AppText>
        <AppText variant="caption" color="muted" style={{ marginTop: 4 }}>Added by {plan.createdByName}</AppText>
        {spent > 0 ? <AppText style={{ marginTop: 4 }}>Spent on this plan: {money(spent)}</AppText> : null}
        {plan.placeName ? <AppText style={{ marginTop: 4 }}>{plan.placeName}</AppText> : null}
        {plan.note ? <AppText color="muted" style={{ marginTop: 8 }}>{plan.note}</AppText> : null}
      </Card>

      {hasPin ? (
        <View style={{ marginBottom: spacing.sm }}>
          <View style={{ height: 160, borderRadius: radius.md, overflow: "hidden", marginBottom: spacing.sm }}>
            <MapView
              style={{ flex: 1 }}
              scrollEnabled={false}
              zoomEnabled={false}
              initialRegion={{ latitude: plan.latitude, longitude: plan.longitude, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
            >
              <Marker coordinate={{ latitude: plan.latitude, longitude: plan.longitude }} />
            </MapView>
          </View>
          <Button title="Get directions" onPress={() => getDirections(plan.latitude, plan.longitude)} />
        </View>
      ) : null}

      <AppText variant="subtitle" style={{ marginTop: spacing.sm, marginBottom: spacing.xs }}>Activity log</AppText>
      {logs.length === 0 ? <AppText color="muted" style={{ marginBottom: spacing.sm }}>No notes yet.</AppText> : null}
      {logs.map((l) => (
        <Card key={l.$id} style={{ padding: 12 }}>
          <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
            <View style={{ flex: 1 }}>
              <AppText>{l.text}</AppText>
              <AppText variant="caption" color="muted" style={{ marginTop: 2 }}>
                {l.userName} · {new Date(l.$createdAt).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </AppText>
            </View>
            {l.userId === user?.$id || isOrganizer ? (
              <Pressable onPress={() => removeLog(l.$id)} hitSlop={10} accessibilityLabel="Delete note">
                <Ionicons name="trash-outline" size={20} color={theme.danger} />
              </Pressable>
            ) : null}
          </View>
        </Card>
      ))}
      <Input value={text} onChangeText={setText} placeholder="Write a note about this activity" maxLength={500} multiline />
      <Button title="Add note" variant="outline" onPress={postLog} />

      <AppText variant="subtitle" style={{ marginTop: spacing.lg, marginBottom: spacing.xs }}>Spending</AppText>
      {spendings.length === 0 ? (
        <AppText color="muted" style={{ marginBottom: spacing.sm }}>Nothing spent on this plan yet.</AppText>
      ) : (
        <AppText variant="caption" color="muted" style={{ marginBottom: spacing.sm }}>Swipe left on a spending to delete it.</AppText>
      )}
      {spendings.map((s) => (
        <SwipeDelete key={s.$id} enabled={canEditSpending(s, trip, user)} onDelete={() => confirmDeleteSpending(s)}>
          <Card onPress={() => router.push(`/trip/${id}/spending/${s.$id}`)} style={{ padding: 12 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ flex: 1, marginRight: spacing.sm }}>
                <AppText style={{ fontWeight: "700" }}>{s.title}</AppText>
                <AppText variant="caption" color="muted">Paid by {s.payerName}</AppText>
                <AppText variant="caption" color="muted" numberOfLines={2}>
                  Split with {(s.splitWith || []).map(nameOf).join(", ")}
                </AppText>
              </View>
              <AppText variant="subtitle" color="primary" style={{ fontWeight: "800" }}>{money(s.amount)}</AppText>
            </View>
          </Card>
        </SwipeDelete>
      ))}
      <Button title="Add spending for this plan" variant="outline"
        onPress={() => router.push(`/trip/${id}/spending/new?planId=${planId}`)} />

      <AppText variant="subtitle" style={{ marginTop: spacing.lg, marginBottom: spacing.xs }}>
        Photos ({photos.length})
      </AppText>
      <PhotoGrid photos={photos} onOpen={setViewing} />
      {photoMsg ? <AppText variant="caption" color="muted" style={{ marginTop: spacing.xs }}>{photoMsg}</AppText> : null}
      <View style={{ flexDirection: "row", marginTop: spacing.sm }}>
        <Button title="Take photo" onPress={takePhoto} loading={uploading} style={{ flex: 1, marginRight: spacing.sm }} />
        <Button title="From library" variant="outline" onPress={pickPhoto} disabled={uploading} style={{ flex: 1 }} />
      </View>

      {canEdit ? (
        <View style={{ marginTop: spacing.lg }}>
          <Button title="Edit plan" variant="outline" onPress={() => router.push(`/trip/${id}/plan/${planId}/edit`)} />
          <Button title="Delete plan" variant="danger" onPress={confirmDelete} style={{ marginTop: spacing.sm }} />
        </View>
      ) : null}

      {viewing ? (
        <PhotoViewer
          photo={viewing}
          onClose={() => setViewing(null)}
          onDelete={canDeletePhoto(viewing, trip, user) ? () => confirmDeletePhoto(viewing) : null}
        />
      ) : null}
    </ScrollView>
  );
}