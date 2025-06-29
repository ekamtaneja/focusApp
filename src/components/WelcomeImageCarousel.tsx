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

const ORIGINAL_LENGTH = originalImages.length;

interface WelcomeImageCarouselProps {
  onPageChange?: (page: number) => void;
}

const WelcomeImageCarousel: React.FC<WelcomeImageCarouselProps> = ({
  onPageChange,
}) => {
  // Start at index 0 (first real image) for fade carousel
  const [currentIndex, setCurrentIndex] = useState(0);
  const [nextIndex, setNextIndex] = useState(-1);
  const currentOpacity = useRef(new Animated.Value(1)).current;
  const nextOpacity = useRef(new Animated.Value(0)).current;
  const autoAdvanceTimer = useRef<NodeJS.Timeout>();
  const isAnimating = useRef(false);
  const swipeProgress = useRef(0);

  // Create opacity values for all images to avoid recreating them
  const imageOpacities = useRef(
    originalImages.map((_, index) => new Animated.Value(index === 0 ? 1 : 0)),
  ).current;

  // Get the actual logical index (0-4) - no more duplicates needed
  const getLogicalIndex = (index: number) => {
    return (index + ORIGINAL_LENGTH) % ORIGINAL_LENGTH;
  };

  console.log(
    `🔍 FADE CAROUSEL STATE: current=${currentIndex} (${["IMAGE1", "IMAGE2", "IMAGE3", "IMAGE4", "IMAGE5"][currentIndex]}), next=${nextIndex >= 0 ? nextIndex + " (" + ["IMAGE1", "IMAGE2", "IMAGE3", "IMAGE4", "IMAGE5"][nextIndex] + ")" : "none"}`,
  );

  const fadeToIndex = (index: number, animated = true) => {
    const normalizedIndex = getLogicalIndex(index);
    console.log(`📍 Fading to image ${normalizedIndex + 1}`);

    if (animated) {
      isAnimating.current = true;

      // Get current opacity values
      const currentOpacityValue =
        (imageOpacities[currentIndex] as any)._value || 1;
      const nextOpacityValue =
        (imageOpacities[normalizedIndex] as any)._value || 0;

      // If we're already mostly faded to the target state, just snap
      if (nextOpacityValue > 0.7 || currentOpacityValue < 0.3) {
        console.log(`🎯 Snap to final state - no animation needed`);
        // Hide all images first
        imageOpacities.forEach((opacity, idx) => {
          opacity.setValue(idx === normalizedIndex ? 1 : 0);
        });

        setCurrentIndex(normalizedIndex);
        setNextIndex(-1);
        isAnimating.current = false;
        swipeProgress.current = 0;
        return;
      }

      // Calculate dynamic duration based on remaining fade distance
      const fadeDistance = Math.max(currentOpacityValue, 1 - nextOpacityValue);
      const duration = Math.max(Math.min(fadeDistance * 250, 250), 80); // Min 80ms, max 250ms

      console.log(`🎬 Completing transition with animation`);
      console.log(
        `🎭 Animation from current:${currentOpacityValue.toFixed(2)}, next:${nextOpacityValue.toFixed(2)}, duration:${duration}ms`,
      );

      // Fade out current image and fade in new image
      Animated.parallel([
        Animated.timing(imageOpacities[currentIndex], {
          toValue: 0,
          duration: duration,
          useNativeDriver: true,
        }),
        Animated.timing(imageOpacities[normalizedIndex], {
          toValue: 1,
          duration: duration,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Ensure only the target image is visible
        imageOpacities.forEach((opacity, idx) => {
          opacity.setValue(idx === normalizedIndex ? 1 : 0);
        });

        setCurrentIndex(normalizedIndex);
        setNextIndex(-1);
        isAnimating.current = false;
        swipeProgress.current = 0;
      });
    } else {
      // Snap to final state immediately
      imageOpacities.forEach((opacity, idx) => {
        opacity.setValue(idx === normalizedIndex ? 1 : 0);
      });

      setCurrentIndex(normalizedIndex);
      setNextIndex(-1);
      isAnimating.current = false;
      swipeProgress.current = 0;
    }
  };

  const goToSlide = (targetIndex: number) => {
    const logicalIndex = getLogicalIndex(targetIndex);
    console.log(
      `📍 Going to slide ${targetIndex} (logical: ${logicalIndex}, ${["IMAGE1", "IMAGE2", "IMAGE3", "IMAGE4", "IMAGE5"][logicalIndex]})`,
    );

    // Don't transition if we're already on the target image
    if (logicalIndex === currentIndex) {
      console.log("🚫 Already on target image, skipping transition");
      return;
    }

    // Set up the next image to fade in
    setNextIndex(logicalIndex);
    fadeToIndex(targetIndex);
    onPageChange?.(logicalIndex);
  };

  const startAutoAdvance = () => {
    if (autoAdvanceTimer.current) {
      clearTimeout(autoAdvanceTimer.current);
    }

    autoAdvanceTimer.current = setTimeout(() => {
      if (isAnimating.current) {
        // Retry auto-advance in a short time
        setTimeout(() => startAutoAdvance(), 100);
        return;
      }

      const nextIdx = currentIndex + 1;
      console.log(`⏰ Auto-advancing from ${currentIndex} to ${nextIdx}`);
      goToSlide(nextIdx);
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
      console.log("👆 Pan started - fade mode");
      // Stop all animations
      imageOpacities.forEach((opacity) => opacity.stopAnimation());
      isAnimating.current = false;
      stopAutoAdvance();

      // Reset to clean state if no transition was in progress
      if (nextIndex === -1) {
        imageOpacities.forEach((opacity, idx) => {
          opacity.setValue(idx === currentIndex ? 1 : 0);
        });
        swipeProgress.current = 0;
      }
    },
    onPanResponderMove: (_, gestureState) => {
      // Minimum movement to start showing next image
      if (Math.abs(gestureState.dx) < 10) {
        return;
      }

      const swipeDistance = Math.abs(gestureState.dx);
      const maxSwipeDistance = screenWidth * 0.5; // Halfway point
      const progress = Math.min(swipeDistance / maxSwipeDistance, 1);

      swipeProgress.current = progress;

      // Determine next image based on swipe direction
      let targetNextIndex;
      if (gestureState.dx > 0) {
        // Swiping right (previous)
        targetNextIndex = getLogicalIndex(currentIndex - 1);
      } else {
        // Swiping left (next)
        targetNextIndex = getLogicalIndex(currentIndex + 1);
      }

      // Set next image if not already set or if direction changed
      // But never set next to be the same as current to avoid duplicate renders
      if (nextIndex !== targetNextIndex && targetNextIndex !== currentIndex) {
        setNextIndex(targetNextIndex);
      }

      // Calculate opacity based on progress with smoother curves
      if (progress <= 0.5) {
        // First half: fade out current image
        const fadeOutProgress = progress * 2; // 0 to 1
        imageOpacities[currentIndex].setValue(Math.max(1 - fadeOutProgress, 0));
        if (targetNextIndex !== currentIndex) {
          imageOpacities[targetNextIndex].setValue(0);
        }
      } else {
        // Second half: fade in next image
        const fadeInProgress = (progress - 0.5) * 2; // 0 to 1
        imageOpacities[currentIndex].setValue(0);
        if (targetNextIndex !== currentIndex) {
          imageOpacities[targetNextIndex].setValue(Math.min(fadeInProgress, 1));
        }
      }
    },
    onPanResponderRelease: (_, gestureState) => {
      const swipeThreshold = screenWidth * 0.25;
      const progress = swipeProgress.current;

      console.log(
        `👆 Pan released: dx=${gestureState.dx}, progress=${progress}, threshold=${swipeThreshold}`,
      );

      if (Math.abs(gestureState.dx) > swipeThreshold || progress > 0.5) {
        // Complete the transition
        let targetIndex;
        if (gestureState.dx > 0) {
          // Swiping right (previous)
          targetIndex = currentIndex - 1;
          console.log("◀️ Completing swipe to previous");
        } else {
          // Swiping left (next)
          targetIndex = currentIndex + 1;
          console.log("▶️ Completing swipe to next");
        }
        goToSlide(targetIndex);
      } else {
        // Snap back to current image
        console.log("⏸️ Snapping back to current image");
        isAnimating.current = true;

        // Get current opacity values for smooth snap-back
        const currentOpacityValue =
          (imageOpacities[currentIndex] as any)._value || 1;
        const nextOpacityValue =
          nextIndex >= 0 ? (imageOpacities[nextIndex] as any)._value || 0 : 0;

        // Calculate snap-back duration based on how far we are from original state
        const snapBackDuration = Math.max(
          (1 - currentOpacityValue + nextOpacityValue) * 200,
          100,
        );

        console.log(
          `🔄 Snap back animation: current=${currentOpacityValue.toFixed(2)}, next=${nextOpacityValue.toFixed(2)}, duration=${snapBackDuration}ms`,
        );

        const animations = [
          Animated.timing(imageOpacities[currentIndex], {
            toValue: 1,
            duration: snapBackDuration,
            useNativeDriver: true,
          }),
        ];

        if (nextIndex >= 0) {
          animations.push(
            Animated.timing(imageOpacities[nextIndex], {
              toValue: 0,
              duration: snapBackDuration,
              useNativeDriver: true,
            }),
          );
        }

        Animated.parallel(animations).start(() => {
          // Ensure only current image is visible
          imageOpacities.forEach((opacity, idx) => {
            opacity.setValue(idx === currentIndex ? 1 : 0);
          });

          setNextIndex(-1);
          isAnimating.current = false;
          swipeProgress.current = 0;
        });
      }

      // Delay auto-advance restart to avoid interference with snap-back animation
      setTimeout(() => {
        if (!isAnimating.current) {
          startAutoAdvance();
        }
      }, 100);
    },
    onPanResponderTerminate: () => {
      console.log("🛑 Pan terminated - fade mode");
      // Snap back to current image with improved logic
      isAnimating.current = true;

      // Get current opacity values for smooth snap-back
      const currentOpacityValue =
        (imageOpacities[currentIndex] as any)._value || 1;
      const nextOpacityValue =
        nextIndex >= 0 ? (imageOpacities[nextIndex] as any)._value || 0 : 0;

      // Calculate snap-back duration based on how far we are from original state
      const snapBackDuration = Math.max(
        (1 - currentOpacityValue + nextOpacityValue) * 200,
        100,
      );

      console.log(
        `🔄 Terminate snap back: current=${currentOpacityValue.toFixed(2)}, next=${nextOpacityValue.toFixed(2)}, duration=${snapBackDuration}ms`,
      );

      const animations = [
        Animated.timing(imageOpacities[currentIndex], {
          toValue: 1,
          duration: snapBackDuration,
          useNativeDriver: true,
        }),
      ];

      if (nextIndex >= 0) {
        animations.push(
          Animated.timing(imageOpacities[nextIndex], {
            toValue: 0,
            duration: snapBackDuration,
            useNativeDriver: true,
          }),
        );
      }

      Animated.parallel(animations).start(() => {
        // Ensure only current image is visible
        imageOpacities.forEach((opacity, idx) => {
          opacity.setValue(idx === currentIndex ? 1 : 0);
        });

        setNextIndex(-1);
        isAnimating.current = false;
        swipeProgress.current = 0;
        startAutoAdvance();
      });
    },
  });

  useEffect(() => {
    startAutoAdvance();
    return () => stopAutoAdvance();
  }, [currentIndex]);

  // Initialize with first image
  useEffect(() => {
    onPageChange?.(currentIndex);
  }, []);

  return (
    <View style={styles.container} {...panResponder.panHandlers}>
      {/* Render all images with stable opacity values */}
      {originalImages.map((ImageComponent, index) => {
        return (
          <Animated.View
            key={index}
            style={[
              styles.imageContainer,
              {
                opacity: imageOpacities[index],
              },
            ]}
          >
            {React.createElement(ImageComponent)}
          </Animated.View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: Math.min(screenHeight * 0.65, 650),
    width: screenWidth,
    overflow: "hidden",
    position: "relative",
  },
  imageContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    width: screenWidth,
    height: Math.min(screenHeight * 0.65, 650),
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
