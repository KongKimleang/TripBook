import { Stack } from "expo-router";
import Placeholder from "../../../components/ui/Placeholder";

export default function Budget() {
  return (
    <>
      <Stack.Screen options={{ title: "Budget" }} />
      <Placeholder
        title="Budget"
        purpose="The total spent, a table of every spending with who paid and who shares it, and a summary of who pays whom."
        phase="Phase 7"
      />
    </>
  );
}