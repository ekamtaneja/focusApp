import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Dimensions,
  Animated,
  PanResponder,
  StyleSheet,
  Image,
} from "react-native";
const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Import PNG images
const welcomeImage1 = require("../assets/pngImages/welcomeImage1.png");
const welcomeImage2 = require("../assets/pngImages/welcomeImage2.png");
const welcomeImage3 = require("../assets/pngImages/welcomeImage3.png");
const welcomeImage4 = require("../assets/pngImages/welcomeImage4.png");
const welcomeImage5 = require("../assets/pngImages/welcomeImage5.png");

// Image components using PNG files
const WelcomeImage1 = () => {
  console.log("Rendering WelcomeImage1 - PNG");
  return (
    <Image
      source={welcomeImage1}
      style={styles.imageStyle}
      resizeMode="cover"
    />
  );
};

const WelcomeImage2 = () => {
  console.log("Rendering WelcomeImage2 - PNG");
  return (
    <Image
      source={welcomeImage2}
      style={styles.imageStyle}
      resizeMode="cover"
    />
  );
};

const WelcomeImage3 = () => {
  console.log("Rendering WelcomeImage3 - PNG");
  return (
    <Image
      source={welcomeImage3}
      style={styles.imageStyle}
      resizeMode="cover"
    />
  );
};

const WelcomeImage4 = () => {
  console.log("Rendering WelcomeImage4 - PNG");
  return (
    <Image
      source={welcomeImage4}
      style={styles.imageStyle}
      resizeMode="cover"
    />
  );
};

const WelcomeImage5 = () => {
  console.log("Rendering WelcomeImage5 - PNG");
  return (
    <Image
      source={welcomeImage5}
      style={styles.imageStyle}
      resizeMode="cover"
    />
  );
};

const originalImages = [
  WelcomeImage1, // BLUE
  WelcomeImage2, // PINK
  WelcomeImage3, // ORANGE
  WelcomeImage4, // GREEN
  WelcomeImage5, // SVG
];

// Create infinite carousel by duplicating edge slides
const images = [
  originalImages[originalImages.length - 1], // Last image as first (for infinite left scroll)
  ...originalImages,
  originalImages[0], // First image as last (for infinite right scroll)
];

const ORIGINAL_LENGTH = originalImages.length;

interface WelcomeImageCarouselProps {
  onPageChange?: (page: number) => void;
}

const WelcomeImageCarousel: React.FC<WelcomeImageCarouselProps> = ({
  onPageChange,
}) => {
  // Start at index 1 (which is the real first image) to account for duplicated last image at index 0
  const [currentIndex, setCurrentIndex] = useState(1);
  const scrollX = useRef(new Animated.Value(-screenWidth)).current; // Start at -screenWidth
  const autoAdvanceTimer = useRef<NodeJS.Timeout>();
  const isAnimating = useRef(false);

  // Convert carousel index to logical index (0-4)
  const getLogicalIndex = (carouselIndex: number) => {
    if (carouselIndex === 0) return ORIGINAL_LENGTH - 1; // Duplicate last image
    if (carouselIndex === images.length - 1) return 0; // Duplicate first image
    return carouselIndex - 1; // Normal images
  };

  console.log(
    `🔍 CURRENT STATE: carousel=${currentIndex}, logical=${getLogicalIndex(currentIndex)}, expected=${["IMAGE1", "IMAGE2", "IMAGE3", "IMAGE4", "IMAGE5"][getLogicalIndex(currentIndex)]}`,
  );

  const snapToPosition = (index: number, animated = true) => {
    const targetPosition = -index * screenWidth;
    console.log(
      `📍 Snapping to carousel index ${index} (position: ${targetPosition})`,
    );

    if (animated) {
      isAnimating.current = true;
      Animated.spring(scrollX, {
        toValue: targetPosition,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }).start(() => {
        isAnimating.current = false;
        handleInfiniteScroll(index);
      });
    } else {
      scrollX.setValue(targetPosition);
      isAnimating.current = false;
    }
  };

  const handleInfiniteScroll = (index: number) => {
    // Handle infinite scroll by jumping to the equivalent real position
    if (index === 0) {
      // We're showing the duplicate last image, jump to the real last image
      console.log(
        "🔄 Infinite scroll: jumping from duplicate last to real last",
      );
      setCurrentIndex(ORIGINAL_LENGTH);
      scrollX.setValue(-ORIGINAL_LENGTH * screenWidth);
    } else if (index === images.length - 1) {
      // We're showing the duplicate first image, jump to the real first image
      console.log(
        "🔄 Infinite scroll: jumping from duplicate first to real first",
      );
      setCurrentIndex(1);
      scrollX.setValue(-1 * screenWidth);
    }
  };

  const goToSlide = (index: number) => {
    const logicalIndex = getLogicalIndex(index);
    console.log(
      `📍 Going to carousel slide ${index} (logical: ${logicalIndex}, ${["IMAGE1", "IMAGE2", "IMAGE3", "IMAGE4", "IMAGE5"][logicalIndex]})`,
    );

    setCurrentIndex(index);
    snapToPosition(index);
    onPageChange?.(logicalIndex);
  };

  const startAutoAdvance = () => {
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
    }

    autoAdvanceTimer.current = setTimeout(() => {
      // Only block auto-advance if we're in the middle of an infinite scroll jump
      if (isAnimating.current) {
        // Retry auto-advance in a short time
        setTimeout(() => startAutoAdvance(), 100);
        return;
      }

      const nextIndex = currentIndex + 1;
      console.log(`⏰ Auto-advancing from ${currentIndex} to ${nextIndex}`);
      goToSlide(nextIndex);
    }, 5000);
  };

  const stopAutoAdvance = () => {
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
      autoAdvanceTimer.current = undefined;
    }
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gestureState) => {
      return (
        Math.abs(gestureState.dx) > Math.abs(gestureState.dy) &&
        Math.abs(gestureState.dx) > 10
      );
    },
    onPanResponderGrant: () => {
      console.log("👆 Pan started");
      // Stop any ongoing animations to make it immediately responsive
      scrollX.stopAnimation();
      isAnimating.current = false;
      stopAutoAdvance();
    },
    onPanResponderMove: (_, gestureState) => {
      const newValue = gestureState.dx - currentIndex * screenWidth;
      scrollX.setValue(newValue);
    },
    onPanResponderRelease: (_, gestureState) => {
      const swipeThreshold = screenWidth * 0.25;
      let nextIndex = currentIndex;

      console.log(
        `👆 Pan released: dx=${gestureState.dx}, threshold=${swipeThreshold}`,
      );

      if (gestureState.dx > swipeThreshold) {
        // Swiping right (previous)
        nextIndex = currentIndex - 1;
        console.log("◀️ Swiping to previous");
      } else if (gestureState.dx < -swipeThreshold) {
        // Swiping left (next)
        nextIndex = currentIndex + 1;
        console.log("▶️ Swiping to next");
      } else {
        console.log("⏸️ Not enough swipe distance, staying on current slide");
      }

      goToSlide(nextIndex);
      startAutoAdvance();
    },
    onPanResponderTerminate: () => {
      console.log("🛑 Pan terminated");
      goToSlide(currentIndex);
      startAutoAdvance();
    },
  });

  useEffect(() => {
    startAutoAdvance();
    return () => stopAutoAdvance();
  }, [currentIndex]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.slider,
          {
            transform: [{ translateX: scrollX }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        {images.map((ImageComponent, index) => {
          const logicalIndex = getLogicalIndex(index);
          const label =
            index === 0
              ? "IMAGE5 (duplicate)"
              : index === images.length - 1
                ? "IMAGE1 (duplicate)"
                : ["IMAGE1", "IMAGE2", "IMAGE3", "IMAGE4", "IMAGE5"][
                    logicalIndex
                  ];
          console.log(`🖼️ Rendering slot ${index} for ${label}`);
          return (
            <View key={index} style={styles.slide}>
              <ImageComponent />
            </View>
          );
        })}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: Math.min(screenHeight * 0.65, 650),
    width: screenWidth,
    overflow: "hidden",
  },
  slider: {
    flexDirection: "row",
    width: screenWidth * images.length,
  },
  slide: {
    width: screenWidth,
    justifyContent: "center",
    alignItems: "center",
  },
  imageStyle: {
    width: screenWidth,
    height: Math.min(screenHeight * 0.63, 630),
    borderRadius: 0,
  },
});

export default WelcomeImageCarousel;
