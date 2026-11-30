import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";
import SpendingForm from "../../../../components/trip/SpendingForm";
import AppText from "../../../../components/ui/AppText";
import Button from "../../../../components/ui/Button";
import Card from "../../../../components/ui/Card";
import Screen from "../../../../components/ui/Screen";
import { useAuth } from "../../../../context/AuthContext";
import { listMembers } from "../../../../lib/members";
import { money } from "../../../../lib/money";
import { listPlans } from "../../../../lib/plans";
import { canEditSpending, deleteSpending, getSpending, updateSpending } from "../../../../lib/spendings";
import { getTrip } from "../../../../lib/trips";
import { spacing } from "../../../../theme/tokens";

export default function EditSpending() {
  const { id, spendingId } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [spending, setSpending] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getTrip(id), listMembers(id), listPlans(id), getSpending(spendingId)])
      .then(([t, m, p, s]) => { setTrip(t); setMembers(m); setPlans(p); setSpending(s); })
      .catch((e) => setError(e.message));
  }, [id, spendingId]);

  if (error) return <Screen><AppText color="danger">{error}</AppText></Screen>;
  if (!trip || !spending) return <ActivityIndicator style={{ marginTop: 40 }} />;

  if (!canEditSpending(spending, trip, user)) {
    return (
      <Screen>
        <Stack.Screen options={{ title: "Spending" }} />
        <Card>
          <AppText variant="title">{spending.title}</AppText>
          <AppText variant="subtitle" color="primary">{money(spending.amount)}</AppText>
          <AppText color="muted">Paid by {spending.payerName}</AppText>
        </Card>
        <AppText color="muted">Only the person who added or paid for this, or the organizer, can edit it.</AppText>
      </Screen>
    );
  }

  async function onSubmit(data) {
    await updateSpending(spendingId, data);
    router.back();
  }

  function confirmDelete() {
    Alert.alert("Delete this spending?", "It is removed from the budget for everyone.", [
      { text: "Keep it", style: "cancel" },
      {
        text: "Delete", style: "destructive",
        onPress: async () => {
          try {
            await deleteSpending(spendingId);
            router.back();
          } catch (e) {
            Alert.alert("Could not delete", e.message);
          }
        },
      },
    ]);
  }

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: "Edit spending" }} />
      <SpendingForm members={members} plans={plans} initial={spending} submitLabel="Save changes" onSubmit={onSubmit} />
      <View style={{ marginTop: spacing.md }}>
        <Button title="Delete spending" variant="danger" onPress={confirmDelete} />
      </View>
    </Screen>
  );
}