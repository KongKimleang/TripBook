import { Stack, useRouter } from "expo-router";
import { Pressable } from "react-native";
import TripForm from "../../components/trip/TripForm";
import AppText from "../../components/ui/AppText";
import Screen from "../../components/ui/Screen";
import { useAuth } from "../../context/AuthContext";
import { createTrip } from "../../lib/trips";

export default function NewTrip() {
  const { user } = useAuth();
  const router = useRouter();

  async function onSubmit(data) {
    await createTrip(user, data);
    router.back(); // back to My Trips, which reloads itself
  }

  return (
    <Screen scroll>
      <Stack.Screen
        options={{
          title: "New trip",
          headerLeft: () => (
            <Pressable onPress={() => router.back()} hitSlop={10}>
              <AppText color="primary">Cancel</AppText>
            </Pressable>
          ),
        }}
      />
      <TripForm submitLabel="Create trip" onSubmit={onSubmit} />
    </Screen>
  );
}