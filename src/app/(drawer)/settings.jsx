import { useEffect, useState } from "react";
import { Switch, View } from "react-native";
import AppText from "../../components/ui/AppText";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import Chip from "../../components/ui/Chip";
import Screen from "../../components/ui/Screen";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { explainBlocked } from "../../lib/permissions";
import {
  DAYS_BEFORE,
  disableReminders,
  enableReminders,
  getRemindersOn,
  sendTestReminder,
  syncTripReminders,
} from "../../lib/reminders";
import { listMyTrips } from "../../lib/trips";
import { spacing } from "../../theme/tokens";

const MODES = [
  { key: "system", label: "System" },
  { key: "light", label: "Light" },
  { key: "dark", label: "Dark" },
];

export default function Settings() {
  const { mode, setMode, theme } = useTheme();
  const { user } = useAuth();
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    getRemindersOn().then(setOn);
  }, []);

  async function toggle(value) {
    setMsg("");
    setBusy(true);
    try {
      if (value) {
        const status = await enableReminders();
        if (status === "blocked") return explainBlocked("Notifications");
        if (status !== "granted") return setMsg("Notifications were not allowed, so reminders stay off.");
        setOn(true);
        const n = await syncTripReminders(await listMyTrips(user.$id));
        setMsg(`Reminders on. ${n} ${n === 1 ? "reminder" : "reminders"} scheduled for your upcoming trips.`);
      } else {
        await disableReminders();
        setOn(false);
        setMsg("Reminders off. Scheduled reminders were removed.");
      }
    } catch (e) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function test() {
    setMsg("");
    try {
      const trips = await listMyTrips(user.$id);
      const next = trips.find((t) => t.status === "upcoming" || t.status === "ongoing");
      await sendTestReminder(next);
      setMsg("A test reminder arrives in 5 seconds. You can stay here or go to the home screen.");
    } catch (e) {
      setMsg(e.message);
    }
  }

  return (
    <Screen scroll>
      <Card>
        <AppText variant="subtitle">Appearance</AppText>
        <AppText color="muted" style={{ marginBottom: spacing.md }}>
          System follows your phone's setting.
        </AppText>
        <View style={{ flexDirection: "row" }}>
          {MODES.map((m) => (
            <Chip key={m.key} label={m.label} selected={mode === m.key} onPress={() => setMode(m.key)} />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="subtitle">Notifications</AppText>
        <View style={{ flexDirection: "row", alignItems: "center", marginTop: spacing.sm }}>
          <View style={{ flex: 1, marginRight: spacing.sm }}>
            <AppText>Trip reminders</AppText>
            <AppText variant="caption" color="muted">
              A notification {DAYS_BEFORE} days before each trip, at 9:00 AM.
            </AppText>
          </View>
          <Switch
            value={on}
            onValueChange={toggle}
            disabled={busy}
            trackColor={{ true: theme.primary, false: theme.border }}
            accessibilityLabel="Trip reminders"
          />
        </View>
        {msg ? <AppText variant="caption" color="muted" style={{ marginTop: spacing.sm }}>{msg}</AppText> : null}
        {on ? (
          <Button title="Send test reminder" variant="outline" onPress={test} style={{ marginTop: spacing.md }} />
        ) : null}
      </Card>
    </Screen>
  );
}