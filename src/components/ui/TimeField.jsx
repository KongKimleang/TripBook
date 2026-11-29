import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { Platform, Pressable, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { formatTime, pad } from "../../lib/dates";
import { radius, spacing } from "../../theme/tokens";
import AppText from "./AppText";

const toDate = (t) => {
  const [h, m] = t.split(":").map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
const toStr = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

export default function TimeField({ label, value, onChange }) {
  const { theme, isDark } = useTheme();
  const handle = (_, picked) => picked && onChange(toStr(picked));
  const box = {
    minHeight: 48, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surface,
    borderRadius: radius.md, paddingHorizontal: spacing.sm, justifyContent: "center", alignItems: "flex-start",
  };
  return (
    <View style={{ marginBottom: spacing.md }}>
      <AppText variant="caption" color="muted" style={{ marginBottom: spacing.xs }}>{label}</AppText>
      {Platform.OS === "ios" ? (
        <View style={box}>
          <DateTimePicker value={toDate(value)} mode="time" display="compact" onChange={handle}
            themeVariant={isDark ? "dark" : "light"} />
        </View>
      ) : (
        <Pressable style={[box, { paddingHorizontal: spacing.md }]}
          onPress={() => DateTimePickerAndroid.open({ value: toDate(value), mode: "time", onChange: handle })}>
          <AppText>{formatTime(value)}</AppText>
        </Pressable>
      )}
    </View>
  );
}