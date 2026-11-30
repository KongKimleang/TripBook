import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, RefreshControl, ScrollView, View } from "react-native";
import SpendingMatrix from "../../../components/trip/SpendingMatrix";
import AppText from "../../../components/ui/AppText";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import { useAuth } from "../../../context/AuthContext";
import { useTheme } from "../../../context/ThemeContext";
import { listMembers } from "../../../lib/members";
import { money } from "../../../lib/money";
import { listPlans } from "../../../lib/plans";
import { buildPeople, computeBalances, settleUp } from "../../../lib/settle";
import { canEditSpending, listSpendings, updateSpending } from "../../../lib/spendings";
import { getTrip } from "../../../lib/trips";
import { spacing } from "../../../theme/tokens";

export default function Budget() {
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const { theme } = useTheme();
  const router = useRouter();
  const [trip, setTrip] = useState(null);
  const [members, setMembers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [spendings, setSpendings] = useState([]);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, m, p, s] = await Promise.all([getTrip(id), listMembers(id), listPlans(id), listSpendings(id)]);
      setTrip(t); setMembers(m); setPlans(p); setSpendings(s);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function onRefresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  if (error) return <View style={{ flex: 1, padding: spacing.md }}><AppText color="danger">{error}</AppText></View>;
  if (!trip) return <ActivityIndicator style={{ marginTop: 40 }} color={theme.primary} />;

  const people = buildPeople(members, spendings);
  const balances = computeBalances(people, spendings);
  const transfers = settleUp(balances);
  const total = spendings.reduce((n, s) => n + (s.amount || 0), 0);
  const planTitle = (pid) => (pid ? plans.find((p) => p.$id === pid)?.title ?? "Deleted plan" : "Outside plan");

  // tick or untick a member: show the change at once, then save it
  async function toggle(s, personId) {
    const next = new Set(s.splitWith || []);
    if (next.has(personId)) next.delete(personId);
    else next.add(personId);
    if (next.size === 0) return Alert.alert("Keep at least one person", "A cost must be shared by at least one person.");

    const before = spendings;
    setSpendings((prev) => prev.map((x) => (x.$id === s.$id ? { ...x, splitWith: [...next] } : x)));
    try {
      await updateSpending(s.$id, { splitWith: [...next] });
    } catch (e) {
      setSpendings(before);
      Alert.alert("Could not save", e.message);
    }
  }

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: spacing.md, paddingBottom: spacing.xl }}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} />}
    >
      <Stack.Screen options={{ title: "Budget" }} />

      <Card>
        <AppText variant="caption" color="muted">TOTAL SPENT</AppText>
        <AppText variant="display" color="primary">{money(total)}</AppText>
        <AppText color="muted">
          {spendings.length} {spendings.length === 1 ? "spending" : "spendings"} · {members.length} {members.length === 1 ? "member" : "members"}
        </AppText>
      </Card>

      <Button title="Add spending" onPress={() => router.push(`/trip/${id}/spending/new`)} style={{ marginBottom: spacing.md }} />

      <AppText variant="subtitle" style={{ marginBottom: spacing.sm }}>Per person</AppText>
      {balances.map((b) => (
        <Card key={b.id} style={{ padding: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <AppText style={{ fontWeight: "700", flex: 1 }} numberOfLines={1}>
              {b.name}{b.id === user?.$id ? " (you)" : ""}
            </AppText>
            <AppText color={b.net > 0 ? "success" : b.net < 0 ? "danger" : "muted"} style={{ fontWeight: "700" }}>
              {b.net > 0 ? `Gets back ${money(b.net / 100)}` : b.net < 0 ? `Owes ${money(-b.net / 100)}` : "Settled"}
            </AppText>
          </View>
          <AppText variant="caption" color="muted">Paid {money(b.paid)} · Their share {money(b.share)}</AppText>
        </Card>
      ))}

      <AppText variant="subtitle" style={{ marginTop: spacing.md }}>Spending list</AppText>
      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.sm }}>
        Tap a circle to include or remove a member. Tap a title to edit.
      </AppText>
      <SpendingMatrix
        people={people}
        spendings={spendings}
        planTitle={planTitle}
        canEdit={(s) => canEditSpending(s, trip, user)}
        onToggle={toggle}
        onOpen={(s) => router.push(`/trip/${id}/spending/${s.$id}`)}
      />

      <AppText variant="subtitle" style={{ marginTop: spacing.lg, marginBottom: spacing.sm }}>Settle up</AppText>
      {transfers.length === 0 ? (
        <AppText color="muted">{spendings.length === 0 ? "Nothing to settle yet." : "Everyone is settled up."}</AppText>
      ) : (
        transfers.map((t, i) => (
          <Card key={i} style={{ padding: 12 }}>
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
              <AppText style={{ flex: 1 }}>
                <AppText style={{ fontWeight: "700" }}>{t.from}</AppText> pays <AppText style={{ fontWeight: "700" }}>{t.to}</AppText>
              </AppText>
              <AppText variant="subtitle" color="primary" style={{ fontWeight: "800" }}>{money(t.amount)}</AppText>
            </View>
          </Card>
        ))
      )}
    </ScrollView>
  );
}