import { Ionicons } from "@expo/vector-icons";
import { Pressable, ScrollView, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { money } from "../../lib/money";
import AppText from "../ui/AppText";

const TITLE_W = 140;
const COL_W = 68;
const PAID_W = 96;
const AMT_W = 88;

export default function SpendingMatrix({ people, spendings, planTitle, canEdit, onToggle, onOpen }) {
  const { theme } = useTheme();
  const total = spendings.reduce((n, s) => n + (s.amount || 0), 0);
  const line = { borderBottomWidth: 1, borderColor: theme.border };
  const cell = { justifyContent: "center", paddingHorizontal: 8, minHeight: 56 };

  if (spendings.length === 0) {
    return <AppText color="muted">No spending yet. Tap "Add spending" to record the first one.</AppText>;
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator>
      <View>
        <View style={[{ flexDirection: "row", backgroundColor: theme.surface }, line]}>
          <View style={[cell, { width: TITLE_W, minHeight: 44 }]}><AppText variant="caption" color="muted">Spending</AppText></View>
          {people.map((p) => (
            <View key={p.id} style={[cell, { width: COL_W, minHeight: 44, alignItems: "center" }]}>
              <AppText variant="caption" numberOfLines={1} style={{ fontWeight: "700" }}>{p.name.split(" ")[0]}</AppText>
            </View>
          ))}
          <View style={[cell, { width: PAID_W, minHeight: 44 }]}><AppText variant="caption" color="muted">Paid by</AppText></View>
          <View style={[cell, { width: AMT_W, minHeight: 44, alignItems: "flex-end" }]}><AppText variant="caption" color="muted">Amount</AppText></View>
        </View>

        {spendings.map((s) => {
          const editable = canEdit(s);
          return (
            <View key={s.$id} style={[{ flexDirection: "row" }, line]}>
              <Pressable onPress={() => onOpen(s)} style={[cell, { width: TITLE_W }]}>
                <AppText numberOfLines={1} style={{ fontWeight: "600" }}>{s.title}</AppText>
                <AppText variant="caption" color="muted" numberOfLines={1}>{planTitle(s.planId)}</AppText>
              </Pressable>
              {people.map((p) => {
                const on = (s.splitWith || []).includes(p.id);
                return (
                  <Pressable
                    key={p.id}
                    disabled={!editable}
                    onPress={() => onToggle(s, p.id)}
                    accessibilityLabel={`${p.name} shares ${s.title}`}
                    style={[cell, { width: COL_W, alignItems: "center", opacity: editable ? 1 : 0.5 }]}
                  >
                    <Ionicons name={on ? "checkmark-circle" : "ellipse-outline"} size={26} color={on ? theme.primary : theme.muted} />
                  </Pressable>
                );
              })}
              <Pressable onPress={() => onOpen(s)} style={[cell, { width: PAID_W }]}>
                <AppText numberOfLines={1}>{s.payerName}</AppText>
              </Pressable>
              <Pressable onPress={() => onOpen(s)} style={[cell, { width: AMT_W, alignItems: "flex-end" }]}>
                <AppText style={{ fontWeight: "700" }}>{money(s.amount)}</AppText>
              </Pressable>
            </View>
          );
        })}

        <View style={{ flexDirection: "row", backgroundColor: theme.surface }}>
          <View style={[cell, { width: TITLE_W + COL_W * people.length + PAID_W }]}>
            <AppText style={{ fontWeight: "700" }}>Total</AppText>
          </View>
          <View style={[cell, { width: AMT_W, alignItems: "flex-end" }]}>
            <AppText color="primary" style={{ fontWeight: "800" }}>{money(total)}</AppText>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}