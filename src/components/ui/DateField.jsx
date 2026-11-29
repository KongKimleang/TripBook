import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { formatDate, strToDate, toDateStr } from "../../lib/dates";
import { radius, spacing } from "../../theme/tokens";
import AppText from "./AppText";

export default function DateField({ label, value, onChange }) {
  const { theme, isDark } = useTheme();
  const date = strToDate(value);

  function handle(_, picked) {
    if (picked) onChange(toDateStr(picked));
  }

  const box = {
    minHeight: 48, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface,
    borderRadius: radius.md, paddingHorizontal: spacing.sm, justifyContent: "center", alignItems: "flex-start",
  };

  return (
    <View style={{ marginBottom: spacing.md }}>
      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.xs }}>{label}</AppText>
      {Platform.OS === "ios" ? (
        <View style={box}>
          <DateTimePicker value={date} mode="date" display="compact" onChange={handle}
            themeVariant={isDark ? "dark" : "light"} />
        </View>
      ) : (
        <Pressable style={[box, { paddingHorizontal: spacing.md }]}
          onPress={() => DateTimePickerAndroid.open({ value: date, mode: "date", onChange: handle })}>
          <AppText>{formatDate(value)}</AppText>
        </Pressable>
      )}
    </View>
  );
}