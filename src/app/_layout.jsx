import * as Notifications from "expo-notifications";
import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from "../context/AuthContext";
import { LikesProvider } from "../context/LikesContext";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import "../lib/reminders"; // sets up how reminders are shown while the app is open

function Guard() {
  const { user, loading } = useAuth();
  const { theme, isDark } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const inAuth = segments[0] === "(auth)";
    if (!user && !inAuth) router.replace("/login");
    else if (user && inAuth) router.replace("/");
  }, [user, loading, segments]);

    // tapping a reminder opens its trip (also works when the app was closed)
  const lastResponse = Notifications.useLastNotificationResponse();
  const handled = useRef(null);
  useEffect(() => {
    if (!user || !lastResponse) return;
    const req = lastResponse.notification.request;
    if (handled.current === req.identifier) return; // open each reminder only once
    handled.current = req.identifier;
    const tripId = req.content.data?.tripId;
    if (tripId) router.push(`/trip/${tripId}`);
  }, [lastResponse, user]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", backgroundColor: theme.bg }}>
        <ActivityIndicator size="large" color={theme.primary} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          contentStyle: { backgroundColor: theme.bg },
        }}
      />
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AuthProvider>
          <LikesProvider>
            <Guard />
          </LikesProvider>
        </AuthProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}