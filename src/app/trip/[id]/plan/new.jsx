import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import PlanForm from "../../../../components/trip/PlanForm";
import AppText from "../../../../components/ui/AppText";
import Screen from "../../../../components/ui/Screen";
import { useAuth } from "../../../../context/AuthContext";
import { createPlan } from "../../../../lib/plans";
import { getTrip } from "../../../../lib/trips";

export default function NewPlan() {
  const { id, day } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getTrip(id).then(setTrip).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Screen><AppText color="danger">{error}</AppText></Screen>;
  if (!trip) return <ActivityIndicator style={{ marginTop: 40 }} />;

  async function onSubmit(data) {
    await createPlan(user, id, data);
    router.back();
  }

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: "Add plan" }} />
      <PlanForm trip={trip} defaultDay={Number(day) || 1} submitLabel="Add plan" onSubmit={onSubmit} />
    </Screen>
  );
}