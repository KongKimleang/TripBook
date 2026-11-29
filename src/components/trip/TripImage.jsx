import { Ionicons } from "@expo/vector-icons";
import { Image, View } from "react-native";
import { imageUrl } from "../../lib/files";
import { coverColors } from "../../theme/tokens";

function pickColor(id = "") {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return coverColors[h % coverColors.length];
}

export default function TripImage({ trip, style, iconSize = 32 }) {
  const uri = imageUrl(trip.coverFileId);
  if (uri) return <Image source={{ uri }} style={style} />;
  return (
    <View style={[{ backgroundColor: pickColor(trip.$id), alignItems: "center", justifyContent: "center" }, style]}>
      <Ionicons name="airplane" size={iconSize} color="#FFFFFF" />
    </View>
  );
}