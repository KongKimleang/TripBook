import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Alert, Pressable, View } from "react-native";
import AppText from "../../../components/ui/AppText";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";
import Screen from "../../../components/ui/Screen";
import { useAuth } from "../../../context/AuthContext";
import { useLikes } from "../../../context/LikesContext";
import { useTheme } from "../../../context/ThemeContext";
import { formatDate } from "../../../lib/dates";
import { listMyTrips } from "../../../lib/trips";
import { radius, spacing } from "../../../theme/tokens";

function Stat({ value, label }) {
  const { theme } = useTheme();
  return (
    <View style={{
      flex: 1, marginHorizontal: 4, padding: spacing.md, borderRadius: radius.md, alignItems: "center",
      backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border,
    }}>
      <AppText variant="title" color="primary">{value}</AppText>
      <AppText variant="caption" color="muted">{label}</AppText>
    </View>
  );
}

function LinkRow({ icon, label, onPress }) {
  const { theme } = useTheme();
  return (
    <Pressable onPress={onPress} style={{ flexDirection: "row", alignItems: "center", minHeight: 48 }}>
      <Ionicons name={icon} size={22} color={theme.primary} />
      <AppText style={{ flex: 1, marginLeft: spacing.md }}>{label}</AppText>
      <Ionicons name="chevron-forward" size={18} color={theme.muted} />
    </Pressable>
  );
}

export default function Profile() {
  const { user, logout } = useAuth();
  const { theme } = useTheme();
  const { liked } = useLikes();
  const router = useRouter();
  const [trips, setTrips] = useState([]);

  useFocusEffect(
    useCallback(() => {
      if (user) listMyTrips(user.$id).then(setTrips).catch(() => {});
    }, [user?.$id])
  );

  const count = (s) => trips.filter((t) => t.status === s).length;

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      Alert.alert("Could not log out", error?.message || "Please try again.");
    }
  }

  function confirmLogout() {
    Alert.alert("Log out?", "You can log back in any time.", [
      { text: "Cancel", style: "cancel" },
      { text: "Log out", style: "destructive", onPress: handleLogout },
    ]);
  }

  return (
    <Screen scroll>
      <View style={{ alignItems: "center", marginBottom: spacing.lg }}>
        <View style={{
          width: 88, height: 88, borderRadius: 44, backgroundColor: theme.primary,
          alignItems: "center", justifyContent: "center", marginBottom: spacing.sm,
        }}>
          <AppText variant="display" color="#FFFFFF">{user?.name?.charAt(0).toUpperCase() || "?"}</AppText>
        </View>
        <AppText variant="title">{user?.name}</AppText>
        <AppText color="muted">{user?.email}</AppText>
        {user?.$createdAt ? (
          <AppText variant="caption" color="muted" style={{ marginTop: 2 }}>
            Member since {formatDate(user.$createdAt.slice(0, 10))}
          </AppText>
        ) : null}
      </View>

      <View style={{ flexDirection: "row", marginHorizontal: -4, marginBottom: spacing.md }}>
        <Stat value={trips.length} label="Trips" />
        <Stat value={count("upcoming") + count("ongoing")} label="Coming up" />
        <Stat value={liked.length} label="Saved plans" />
      </View>

      <Card>
        <LinkRow icon="heart-outline" label="Saved plans" onPress={() => router.push("/saved")} />
        <LinkRow icon="settings-outline" label="Settings (theme, reminders)" onPress={() => router.push("/settings")} />
        <LinkRow icon="information-circle-outline" label="About TripBook" onPress={() => router.push("/about")} />
      </Card>

      <Button title="Log out" variant="outline" onPress={confirmLogout} style={{ marginTop: spacing.md }} />
    </Screen>
  );
}