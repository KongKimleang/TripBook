import { View } from "react-native";
import { formatTime } from "../../lib/dates";
import { money } from "../../lib/money";
import AppText from "../ui/AppText";
import Card from "../ui/Card";

export default function PlanCard({ plan, spent, onPress }) {
  return (
    <Card onPress={onPress} style={{ padding: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <View style={{ width: 76 }}>
          <AppText variant="caption" color="primary" style={{ fontWeight: "700" }}>{formatTime(plan.time)}</AppText>
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="subtitle" numberOfLines={2}>{plan.title}</AppText>
          <AppText variant="caption" color="muted" numberOfLines={1}>
            {plan.placeName ? `${plan.placeName} · ` : ""}Added by {plan.createdByName}
          </AppText>
        </View>
        {spent > 0 ? (
          <AppText variant="subtitle" color="primary" style={{ marginLeft: 8, fontWeight: "800" }}>{money(spent)}</AppText>
        ) : null}
      </View>
    </Card>
  );
}