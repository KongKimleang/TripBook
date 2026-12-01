import { Ionicons } from "@expo/vector-icons";
import { Modal, Pressable, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { getDirections } from "../../lib/directions";
import { imageUrl } from "../../lib/files";
import { spacing } from "../../theme/tokens";
import AppText from "../ui/AppText";
import Button from "../ui/Button";

function ZoomImage({ uri }) {
  const { width, height } = useWindowDimensions();
  const scale = useSharedValue(1);
  const savedScale = useSharedValue(1);
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  const savedX = useSharedValue(0);
  const savedY = useSharedValue(0);

  // two fingers: zoom between 1x and 4x
  const pinch = Gesture.Pinch()
    .onUpdate((e) => {
      scale.value = Math.min(4, Math.max(1, savedScale.value * e.scale));
    })
    .onEnd(() => {
      savedScale.value = scale.value;
      if (scale.value === 1) {
        x.value = withTiming(0);
        y.value = withTiming(0);
        savedX.value = 0;
        savedY.value = 0;
      }
    });

  // one finger: move the photo, only while zoomed in
  const pan = Gesture.Pan()
    .averageTouches(true)
    .onUpdate((e) => {
      if (scale.value > 1) {
        x.value = savedX.value + e.translationX;
        y.value = savedY.value + e.translationY;
      }
    })
    .onEnd(() => {
      savedX.value = x.value;
      savedY.value = y.value;
    });

  // double tap: zoom in, or back to normal
  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      const next = scale.value > 1 ? 1 : 2.5;
      scale.value = withTiming(next);
      savedScale.value = next;
      x.value = withTiming(0);
      y.value = withTiming(0);
      savedX.value = 0;
      savedY.value = 0;
    });

  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: x.value }, { translateY: y.value }, { scale: scale.value }],
  }));

  return (
    <GestureDetector gesture={Gesture.Simultaneous(pinch, pan, doubleTap)}>
      <Animated.View style={{ flex: 1, justifyContent: "center", alignItems: "center" }} collapsable={false}>
        <Animated.Image source={{ uri }} resizeMode="contain" style={[{ width, height }, style]} />
      </Animated.View>
    </GestureDetector>
  );
}

export default function PhotoViewer({ photo, onClose, onDelete }) {
  const insets = useSafeAreaInsets();
  const hasGps = photo.latitude != null && photo.longitude != null;
  const when = new Date(photo.$createdAt).toLocaleString([], {
    day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
  });
  const roundBtn = {
    width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center", justifyContent: "center",
  };

  return (
    <Modal visible animationType="fade" presentationStyle="fullScreen" onRequestClose={onClose}>
      {/* gestures inside a Modal need their own root view */}
      <GestureHandlerRootView style={{ flex: 1, backgroundColor: "#000" }}>
        <ZoomImage uri={imageUrl(photo.fileId)} />

        <View style={{
          position: "absolute", top: insets.top + 8, left: spacing.md, right: spacing.md,
          flexDirection: "row", justifyContent: "space-between",
        }}>
          <Pressable onPress={onClose} hitSlop={10} accessibilityLabel="Close photo" style={roundBtn}>
            <Ionicons name="close" size={26} color="#FFFFFF" />
          </Pressable>
          {onDelete ? (
            <Pressable onPress={onDelete} hitSlop={10} accessibilityLabel="Delete photo" style={roundBtn}>
              <Ionicons name="trash-outline" size={22} color="#FF8A8A" />
            </Pressable>
          ) : null}
        </View>

        <View style={{
          position: "absolute", left: spacing.md, right: spacing.md, bottom: insets.bottom + spacing.md,
          padding: spacing.md, borderRadius: 16, backgroundColor: "rgba(0,0,0,0.6)",
        }}>
          <AppText color="#FFFFFF" style={{ fontWeight: "700" }}>{photo.userName}</AppText>
          <AppText variant="caption" color="#DDDDDD">
            {when} · {hasGps ? "Location saved" : "No location"}
          </AppText>
          <AppText variant="caption" color="#AAAAAA" style={{ marginTop: 2 }}>
            Pinch to zoom · double-tap to zoom in or reset
          </AppText>
          {hasGps ? (
            <Button title="Get directions to this spot" variant="outline"
              onPress={() => getDirections(photo.latitude, photo.longitude)}
              style={{ marginTop: spacing.sm, borderColor: "#FFFFFF" }} />
          ) : null}
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}