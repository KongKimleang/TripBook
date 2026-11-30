import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";
import SpendingForm from "../../../../components/trip/SpendingForm";
import AppText from "../../../../components/ui/AppText";
import Screen from "../../../../components/ui/Screen";
import { useAuth } from "../../../../context/AuthContext";
import { listMembers } from "../../../../lib/members";
import { listPlans } from "../../../../lib/plans";
import { createSpending } from "../../../../lib/spendings";

export default function NewSpending() {
  const { id, planId } = useLocalSearchParams();
  const { user } = useAuth();
  const router = useRouter();
  const [members, setMembers] = useState(null);
  const [plans, setPlans] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([listMembers(id), listPlans(id)])
      .then(([m, p]) => { setMembers(m); setPlans(p); })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <Screen><AppText color="danger">{error}</AppText></Screen>;
  if (!members) return <ActivityIndicator style={{ marginTop: 40 }} />;

  async function onSubmit(data) {
    await createSpending(user, id, data);
    router.back();
  }

  return (
    <Screen scroll>
      <Stack.Screen options={{ title: "Add spending" }} />
      <SpendingForm
        members={members}
        plans={plans}
        defaultPlanId={planId}
        defaultPayerId={user.$id}
        submitLabel="Add spending"
        onSubmit={onSubmit}
      />
    </Screen>
  );
}