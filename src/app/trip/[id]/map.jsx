import { Stack } from "expo-router";
import Placeholder from "../../../components/ui/Placeholder";

export default function TripMap() {
  return (
    <>
      <Stack.Screen options={{ title: "Trip map" }} />
      <Placeholder
        title="Trip map"
        purpose="A map showing the places you logged for this trip's plans."
        phase="Phase 6"
      />
    </>
  );
}