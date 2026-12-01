import { Ionicons } from "@expo/vector-icons";
import { Image, Pressable, View } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { imageUrl } from "../../lib/files";
import { radius } from "../../theme/tokens";
import AppText from "../ui/AppText";

export default function PhotoGrid({ photos, onOpen }) {
  const { theme } = useTheme();

  if (photos.length === 0) {
    return <AppText color="muted">No photos yet. Take one to remember this stop.</AppText>;
  }

  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -3 }}>
      {photos.map((p) => (
        <Pressable
          key={p.$id}
          onPress={() => onOpen(p)}
          accessibilityLabel={`Photo by ${p.userName}`}
          style={{ width: "33.333%", padding: 3 }}
        >
          <Image
            source={{ uri: imageUrl(p.fileId) }}
            style={{ width: "100%", aspectRatio: 1, borderRadius: radius.sm, backgroundColor: theme.border }}
          />
          {p.latitude != null ? (
            <View style={{
              position: "absolute", right: 8, bottom: 8, borderRadius: 10, padding: 3,
              backgroundColor: "rgba(0,0,0,0.55)",
            }}>
              <Ionicons name="location" size={12} color="#FFFFFF" />
            </View>
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}