import { useState } from "react";
import { ScrollView, View } from "react-native";
import { spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";
import Chip from "../ui/Chip";
import Input from "../ui/Input";

export default function SpendingForm({ members, plans, initial, defaultPlanId, defaultPayerId, submitLabel, onSubmit }) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [payerId, setPayerId] = useState(initial?.payerId ?? defaultPayerId);
  const [planId, setPlanId] = useState(initial ? initial.planId || "" : defaultPlanId || "");
  const [split, setSplit] = useState(new Set(initial?.splitWith ?? members.map((m) => m.userId)));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  // the payer list is the members, plus the original payer if they have left the trip
  const payers = members.map((m) => ({ id: m.userId, name: m.name }));
  if (initial && !payers.some((p) => p.id === initial.payerId)) {
    payers.push({ id: initial.payerId, name: initial.payerName });
  }

  function toggle(uid) {
    setSplit((prev) => {
      const next = new Set(prev);
      if (next.has(uid)) next.delete(uid);
      else next.add(uid);
      return next;
    });
  }
  const everyone = members.every((m) => split.has(m.userId));

  async function submit() {
    const clean = amount.trim().replace(",", ".");
    const e = {};
    if (!title.trim()) e.title = "What was it for?";
    if (!/^\d{1,7}(\.\d{1,2})?$/.test(clean) || Number(clean) <= 0) e.amount = "Enter an amount like 12.50.";
    if (split.size === 0) e.split = "Choose at least one person to share this cost.";
    setErrors(e);
    if (Object.keys(e).length) return;

    setBusy(true);
    try {
      await onSubmit({
        title: title.trim(),
        amount: Number(clean),
        payerId,
        payerName: payers.find((p) => p.id === payerId)?.name ?? "Unknown",
        splitWith: [...split],
        planId: planId || null,
      });
    } catch (err) {
      setErrors({ form: err.message });
      setBusy(false);
    }
  }

  return (
    <View>
      <Input label="Spending title" value={title} onChangeText={setTitle} error={errors.title}
        placeholder="Lunch, taxi, tickets..." maxLength={150} />
      <Input label="Amount (USD)" value={amount} onChangeText={setAmount} error={errors.amount}
        keyboardType="decimal-pad" placeholder="12.50" />

      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.xs }}>Paid by</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        {payers.map((p) => (
          <Chip key={p.id} label={p.name} selected={payerId === p.id} onPress={() => setPayerId(p.id)} />
        ))}
      </ScrollView>

      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.xs }}>Split with (tap to include or remove)</AppText>
      <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: spacing.xs }}>
        <Chip label="Everyone" selected={everyone}
          onPress={() => setSplit((prev) => new Set([...prev, ...members.map((m) => m.userId)]))} />
        {members.map((m) => (
          <Chip key={m.userId} label={m.name} selected={split.has(m.userId)} onPress={() => toggle(m.userId)} />
        ))}
      </View>
      {errors.split ? <AppText variant="caption" color="danger" style={{ marginBottom: spacing.sm }}>{errors.split}</AppText> : null}

      <AppText variant="caption" color="muted" style={{ marginTop: spacing.sm, marginBottom: spacing.xs }}>Which plan?</AppText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
        <Chip label="Outside plan" selected={planId === ""} onPress={() => setPlanId("")} />
        {plans.map((p) => (
          <Chip key={p.$id} label={`Day ${p.day} · ${p.title}`} selected={planId === p.$id} onPress={() => setPlanId(p.$id)} />
        ))}
      </ScrollView>

      {errors.form ? <AppText color="danger" style={{ marginBottom: spacing.md }}>{errors.form}</AppText> : null}
      <Button title={submitLabel} onPress={submit} loading={busy} />
    </View>
  );
}