import { useRouter } from "expo-router";
import { useSharedValue, withTiming } from "react-native-reanimated";
import { Dimensions } from "react-native";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export const useCustomNavigation = () => {
  const router = useRouter();
  const slideOffset = useSharedValue(0);

  const navigateWithSlideFromLeft = (
    route: string,
    onComplete?: () => void,
  ) => {
    // Start slide animation
    slideOffset.value = withTiming(
      -SCREEN_WIDTH,
      { duration: 300 },
      (finished) => {
        if (finished) {
          // Navigate after animation completes
          router.replace(route);
          if (onComplete) {
            onComplete();
          }
          // Reset offset for next time
          slideOffset.value = 0;
        }
      },
    );
  };

  return {
    navigateWithSlideFromLeft,
    slideOffset,
  };
};
