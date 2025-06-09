import React, { useState } from "react";
import { View, Dimensions } from "react-native";
import { useRouter } from "expo-router";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
} from "react-native-reanimated";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

interface LogoutTransitionProps {
  children: React.ReactNode;
  onLogout: () => Promise<void>;
}

export const LogoutTransition: React.FC<LogoutTransitionProps> = ({
  children,
  onLogout,
}) => {
  const router = useRouter();
  const translateX = useSharedValue(0);
  const [showBackground, setShowBackground] = useState(false);

  const handleLogoutTransition = async () => {
    // First show the background (destination page)
    setShowBackground(true);

    // Execute the logout logic
    await onLogout();

    // Then animate the current page sliding out
    translateX.value = withTiming(
      SCREEN_WIDTH,
      { duration: 350 },
      (finished) => {
        if (finished) {
          runOnJS(() => {
            router.replace("/(auth)/homepage");
            setShowBackground(false);
            translateX.value = 0;
          })();
        }
      },
    );
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }],
    };
  });

  return (
    <View style={{ flex: 1 }}>
      {/* Background - shows destination page */}
      {showBackground && (
        <View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "#f8fafc",
          }}
        />
      )}

      {/* Current page that slides out */}
      <Animated.View style={[{ flex: 1 }, animatedStyle]}>
        {React.cloneElement(children as React.ReactElement, {
          onLogout: handleLogoutTransition,
        })}
      </Animated.View>
    </View>
  );
};
