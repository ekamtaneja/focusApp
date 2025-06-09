import React from "react";
import { View, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { useEffect } from "react";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface CustomTransitionProps {
  children: React.ReactNode;
  isVisible: boolean;
  onTransitionComplete?: () => void;
  direction?: "left" | "right";
}

export const CustomTransition: React.FC<CustomTransitionProps> = ({
  children,
  isVisible,
  onTransitionComplete,
  direction = "left",
}) => {
  const translateX = useSharedValue(
    direction === "left" ? -SCREEN_WIDTH : SCREEN_WIDTH,
  );

  useEffect(() => {
    if (isVisible) {
      translateX.value = withTiming(0, { duration: 300 }, (finished) => {
        if (finished && onTransitionComplete) {
          runOnJS(onTransitionComplete)();
        }
      });
    } else {
      translateX.value = withTiming(
        direction === "left" ? -SCREEN_WIDTH : SCREEN_WIDTH,
        { duration: 300 },
      );
    }
  }, [isVisible, direction, translateX, onTransitionComplete]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <Animated.View style={[{ flex: 1 }, animatedStyle]}>
      {children}
    </Animated.View>
  );
};
