import { Ionicons } from "@expo/vector-icons";
import { Image, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withSequence, withSpring, withTiming,
} from "react-native-reanimated";
import TripImage from "../trip/TripImage";

export default function LikeableImage({ plan, style, iconSize = 32, onPress, onDoubleTap }) {
  const heart = useSharedValue(0);

  // one tap opens the plan (it waits briefly to make sure it's not a double tap)
  const single = Gesture.Tap()
    .runOnJS(true)
    .onEnd((_e, success) => {
      if (success && onPress) onPress();
    });

  // two taps like the plan and pop a heart
  const double = Gesture.Tap()
    .numberOfTaps(2)
    .runOnJS(true)
    .onEnd((_e, success) => {
      if (!success) return;
      onDoubleTap();
      heart.value = withSequence(
        withSpring(1.2),
        withTiming(1, { duration: 120 }),
        withDelay(450, withTiming(0, { duration: 200 }))
      );
    });

  const heartStyle = useAnimatedStyle(() => ({
    opacity: heart.value > 0 ? 1 : 0,
    transform: [{ scale: heart.value }],
  }));

  return (
    <GestureDetector gesture={Gesture.Exclusive(double, single)}>
      <View collapsable={false} style={[style, { overflow: "hidden" }]}>
        {plan.image ? (
          <Image source={plan.image} resizeMode="cover" style={{ width: "100%", height: "100%" }} />
        ) : (
          <TripImage trip={{ $id: plan.id }} iconSize={iconSize} style={{ width: "100%", height: "100%" }} />
        )}
        <Animated.View
          pointerEvents="none"
          style={[{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, alignItems: "center", justifyContent: "center" }, heartStyle]}
        >
          <Ionicons name="heart" size={iconSize * 1.6} color="#FFFFFF" />
        </Animated.View>
      </View>
    </GestureDetector>
  );
}