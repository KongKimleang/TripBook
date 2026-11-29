import { View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { radius, spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";

export default function MemberRow({ member, isOrganizer, isYou }) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: "row", alignItems: "center", minHeight: 52 }}>
      <View style={{
        width: 40, height: 40, borderRadius: 20, backgroundColor: theme.primary,
        alignItems: "center", justifyContent: "center", marginRight: spacing.md,
      }}>
        <AppText color="#FFFFFF" style={{ fontWeight: "700" }}>
          {member.name?.charAt(0).toUpperCase() || "?"}
        </AppText>
      </View>
      <AppText style={{ flex: 1 }} numberOfLines={1}>
        {member.name}{isYou ? " (you)" : ""}
      </AppText>
      {isOrganizer ? (
        <View style={{ borderRadius: radius.pill, borderWidth: 1, borderColor: theme.primary, paddingHorizontal: 10, paddingVertical: 3 }}>
          <AppText variant="caption" color="primary" style={{ fontWeight: "700" }}>Organizer</AppText>
        </View>
      ) : null}
    </View>
  );
}