import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import PlanForm from "../../../../../components/trip/PlanForm";
import AppText from "../../../../../components/ui/AppText";
import Screen from "../../../../../components/ui/Screen";
import { useAuth } from "../../../../../context/AuthContext";
import { getPlan, updatePlan } from "../../../../../lib/plans";
import { getTrip } from "../../../../../lib/trips";

export default function EditPlan() {
  const { id, planId } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [plan, setPlan] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getTrip(id), getPlan(planId)])
      .then(([t, p]) => { setTrip(t); setPlan(p); })
      .catch((e) => setError(e.message));
  }, [id, planId]);

  if (error) return <Screen><AppText color="danger">{error}</AppText></Screen>;
  if (!trip || !plan) return <ActivityIndicator style={{ marginTop: 40 }} />;

  // least privilege: the plan's creator or the trip organizer
  if (user?.$id !== trip.ownerId && user?.$id !== plan.createdBy) {
    return (
      <Screen>
        <Stack.Screen options={{ title: "Edit plan" }} />
        <AppText>Only the person who added this plan, or the organizer, can edit it.</AppText>
      </Screen>
    );
  }

  async function onSubmit(data) {
    await updatePlan(planId, data);
    router.back();
  }

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: "Edit plan" }} />
      <PlanForm trip={trip} initial={plan} submitLabel="Save changes" onSubmit={onSubmit} />
    </Screen>
  );
}