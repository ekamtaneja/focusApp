import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Animated,
  Dimensions,
} from "react-native";
import {
  GestureHandlerRootView,
  PanGestureHandler,
  State,
} from "react-native-gesture-handler";
import Reanimated, {
  useSharedValue,
  useAnimatedStyle,
  useAnimatedGestureHandler,
  withSpring,
  withTiming,
  runOnJS,
  interpolate,
  Extrapolate,
} from "react-native-reanimated";
import { audioManager, SoundTrack } from "../services/AudioManager";
import { FontAwesome } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface MixerModalProps {
  visible: boolean;
  onClose: () => void;
}

interface SwipeableTrackItemProps {
  track: SoundTrack;
  onRemove: (trackId: string) => void;
  onVolumeChange: (trackId: string, volume: number) => void;
}

const SwipeableTrackItem = ({
  track,
  onRemove,
  onVolumeChange,
}: SwipeableTrackItemProps) => {
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(1);
  const scale = useSharedValue(1);

  // Create local copy to avoid Reanimated conflicts
  const trackDisplay = {
    id: track.id,
    title: track.title,
    category: track.category,
    isPlaying: track.isPlaying,
    volume: track.volume,
  };

  const gestureHandler = useAnimatedGestureHandler({
    onStart: () => {
      // Don't scale on initial touch - only when actually moving
    },
    onActive: (event) => {
      // Check if this is primarily a horizontal gesture
      const isHorizontalGesture =
        Math.abs(event.translationX) > Math.abs(event.translationY) * 1.5;

      // Only respond to horizontal gestures that have moved enough
      if (isHorizontalGesture && Math.abs(event.translationX) > 10) {
        // Only scale when there's actual horizontal movement
        if (Math.abs(event.translationX) > 5) {
          scale.value = withSpring(0.95);
        }
        translateX.value = event.translationX;
        opacity.value = 1 - Math.abs(event.translationX) / 300;
      }
    },
    onEnd: (event) => {
      // Always reset scale to normal
      scale.value = withSpring(1);

      // Check if this was primarily a horizontal gesture
      const isHorizontalGesture =
        Math.abs(event.translationX) > Math.abs(event.translationY) * 1.5;

      if (
        isHorizontalGesture &&
        (Math.abs(event.translationX) > 150 || Math.abs(event.velocityX) > 500)
      ) {
        // Swipe threshold reached - remove the track
        const direction = event.translationX > 0 ? 300 : -300;
        translateX.value = withTiming(direction, { duration: 300 });
        opacity.value = withTiming(0, { duration: 300 }, () => {
          runOnJS(onRemove)(trackDisplay.id);
        });
      } else {
        // Smooth back to original position
        translateX.value = withSpring(0, {
          damping: 20,
          stiffness: 300,
        });
        opacity.value = withSpring(1, {
          damping: 20,
          stiffness: 300,
        });
      }
    },
    onFail: () => {
      // Reset to original position when gesture fails (e.g., due to vertical movement)
      scale.value = withSpring(1, {
        damping: 25,
        stiffness: 400,
      });
      translateX.value = withSpring(0, {
        damping: 25,
        stiffness: 400,
      });
      opacity.value = withSpring(1, {
        damping: 25,
        stiffness: 400,
      });
    },
    onCancel: () => {
      // Reset to original position when gesture is cancelled
      scale.value = withSpring(1, {
        damping: 25,
        stiffness: 400,
      });
      translateX.value = withSpring(0, {
        damping: 25,
        stiffness: 400,
      });
      opacity.value = withSpring(1, {
        damping: 25,
        stiffness: 400,
      });
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }, { scale: scale.value }],
      opacity: opacity.value,
    };
  });

  return (
    <PanGestureHandler
      onGestureEvent={gestureHandler}
      activeOffsetX={[-15, 15]}
      failOffsetY={[-20, 20]}
      shouldCancelWhenOutside={true}
    >
      <Reanimated.View style={[styles.trackMixer, animatedStyle]}>
        {/* Track Info */}
        <View style={styles.trackHeader}>
          <View style={styles.trackInfo}>
            <Text style={styles.trackTitle}>{trackDisplay.title}</Text>
            <Text style={styles.trackCategory}>{trackDisplay.category}</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.trackPauseButton,
              {
                backgroundColor: trackDisplay.isPlaying ? "#dc2626" : "#16a34a",
              },
            ]}
            onPress={() => {
              if (trackDisplay.isPlaying) {
                audioManager.pauseTrack(trackDisplay.id);
              } else {
                audioManager.playTrack(trackDisplay.id);
              }
            }}
          >
            <FontAwesome
              name={trackDisplay.isPlaying ? "pause" : "play"}
              size={12}
              color="white"
            />
          </TouchableOpacity>
        </View>

        {/* Volume Control */}
        <View style={styles.volumeSection}>
          <View style={styles.volumeControl}>
            <FontAwesome name="volume-down" size={14} color="#888" />
            <Slider
              style={styles.volumeSlider}
              minimumValue={0}
              maximumValue={1}
              value={trackDisplay.volume}
              onValueChange={(volume) =>
                onVolumeChange(trackDisplay.id, volume)
              }
              minimumTrackTintColor="#fbbf24"
              maximumTrackTintColor="#333"
              thumbTintColor="#fbbf24"
            />
            <FontAwesome name="volume-up" size={14} color="#888" />
            <Text style={styles.volumeValue}>
              {Math.round(trackDisplay.volume * 100)}%
            </Text>
          </View>
        </View>
      </Reanimated.View>
    </PanGestureHandler>
  );
};

const MixerModal = ({ visible, onClose }: MixerModalProps) => {
  const [activeTracks, setActiveTracks] = useState<SoundTrack[]>([]);
  const [isVisible, setIsVisible] = useState(visible);

  // Simple animation values for show/hide
  const fadeAnim = React.useRef(new Animated.Value(0)).current;
  const slideAnim = React.useRef(
    new Animated.Value(SCREEN_HEIGHT * 0.5),
  ).current;

  // Modal swipe gesture values
  const modalTranslateY = useSharedValue(0);
  const modalHeight = useSharedValue(SCREEN_HEIGHT * 0.5);
  const isExpanded = useSharedValue(false);

  // Modal gesture handler with three-state system
  const modalGestureHandler = useAnimatedGestureHandler({
    onStart: () => {
      // Store the initial state
    },
    onActive: (event) => {
      const { translationY } = event;

      // Only respond to primarily vertical gestures
      if (Math.abs(event.translationY) > Math.abs(event.translationX)) {
        if (translationY < 0) {
          // Swiping up
          if (isExpanded.value) {
            // Already expanded - allow stretching beyond normal height
            const dampedTranslation = translationY * 0.3; // Less movement for stretch effect
            modalTranslateY.value = -(SCREEN_HEIGHT * 0.3) + dampedTranslation;

            // Stretch height beyond normal expanded size
            const stretchAmount = Math.abs(dampedTranslation) * 0.5;
            modalHeight.value = SCREEN_HEIGHT * 0.8 + stretchAmount;
          } else {
            // Not expanded - normal expand behavior
            const dampedTranslation = translationY * 0.5;
            modalTranslateY.value = dampedTranslation;

            const progress =
              Math.abs(dampedTranslation) / (SCREEN_HEIGHT * 0.3);
            const clampedProgress = Math.min(progress, 1);
            modalHeight.value = interpolate(
              clampedProgress,
              [0, 1],
              [SCREEN_HEIGHT * 0.5, SCREEN_HEIGHT * 0.8],
              Extrapolate.CLAMP,
            );
          }
        } else {
          // Swiping down - handle differently based on current state
          if (isExpanded.value) {
            // From expanded state - smooth height and translateY adjustment
            const dampedTranslation = translationY * 0.5; // Even more dampening for down swipes
            const progress = dampedTranslation / (SCREEN_HEIGHT * 0.3);
            const clampedProgress = Math.min(progress, 1);

            // Interpolate height from expanded to compact
            modalHeight.value = interpolate(
              clampedProgress,
              [0, 1],
              [SCREEN_HEIGHT * 0.8, SCREEN_HEIGHT * 0.5],
              Extrapolate.CLAMP,
            );

            // Adjust translateY to keep bottom anchored as height decreases
            modalTranslateY.value = interpolate(
              clampedProgress,
              [0, 1],
              [-(SCREEN_HEIGHT * 0.3), 0],
              Extrapolate.CLAMP,
            );
          } else {
            // From compact state - smooth movement for dismissal
            const dampedTranslation = translationY * 0.5; // Dampened movement
            modalTranslateY.value = Math.max(0, dampedTranslation); // Prevent upward movement
          }
        }
      }
    },
    onEnd: (event) => {
      const { translationY, velocityY } = event;

      // Define state thresholds
      const COMPACT_HEIGHT = SCREEN_HEIGHT * 0.5;
      const EXPANDED_HEIGHT = SCREEN_HEIGHT * 0.8;
      const currentHeight = modalHeight.value;

      // Fast velocity overrides position-based logic
      if (velocityY < -800) {
        // Fast upward swipe - expand
        modalHeight.value = withSpring(EXPANDED_HEIGHT, {
          damping: 20,
          stiffness: 300,
        });
        modalTranslateY.value = withSpring(-(SCREEN_HEIGHT * 0.3), {
          damping: 20,
          stiffness: 300,
        });
        isExpanded.value = true;
        return;
      }

      if (velocityY > 1200 && !isExpanded.value) {
        // Very fast downward swipe from compact state - close modal
        modalTranslateY.value = withTiming(
          SCREEN_HEIGHT,
          { duration: 300 },
          () => {
            runOnJS(onClose)();
          },
        );
        return;
      }

      if (velocityY > 1500 && isExpanded.value && translationY > 150) {
        // Extremely fast downward swipe from expanded state with significant distance - close modal
        modalHeight.value = withTiming(COMPACT_HEIGHT, { duration: 200 });
        modalTranslateY.value = withTiming(
          SCREEN_HEIGHT,
          { duration: 300 },
          () => {
            runOnJS(onClose)();
          },
        );
        return;
      }

      // Position-based logic for slower gestures
      if (translationY < -80) {
        // Swiped up significantly
        if (isExpanded.value) {
          // Already expanded - smooth back to normal expanded state
          modalHeight.value = withSpring(EXPANDED_HEIGHT, {
            damping: 25,
            stiffness: 350,
          });
          modalTranslateY.value = withSpring(-(SCREEN_HEIGHT * 0.3), {
            damping: 25,
            stiffness: 350,
          });
        } else {
          // Not expanded - expand to normal state
          modalHeight.value = withSpring(EXPANDED_HEIGHT, {
            damping: 20,
            stiffness: 300,
          });
          modalTranslateY.value = withSpring(-(SCREEN_HEIGHT * 0.3), {
            damping: 20,
            stiffness: 300,
          });
          isExpanded.value = true;
        }
      } else if (translationY > 200 && !isExpanded.value) {
        // Swiped down far from compact state - close modal
        modalTranslateY.value = withTiming(
          SCREEN_HEIGHT,
          { duration: 300 },
          () => {
            runOnJS(onClose)();
          },
        );
      } else if (translationY > 50 && isExpanded.value) {
        // From expanded state, small deliberate swipe down - return to compact
        modalHeight.value = withSpring(COMPACT_HEIGHT, {
          damping: 20,
          stiffness: 300,
        });
        modalTranslateY.value = withSpring(0, {
          damping: 20,
          stiffness: 300,
        });
        isExpanded.value = false;
      } else if (translationY > 200 && isExpanded.value) {
        // From expanded state, longer swipe down - close modal
        modalHeight.value = withTiming(COMPACT_HEIGHT, { duration: 200 });
        modalTranslateY.value = withTiming(
          SCREEN_HEIGHT,
          { duration: 300 },
          () => {
            runOnJS(onClose)();
          },
        );
      } else {
        // Very small movements - return to current state
        if (isExpanded.value) {
          // Return to normal expanded state (handles stretch-back)
          modalHeight.value = withSpring(EXPANDED_HEIGHT, {
            damping: 25,
            stiffness: 350,
          });
          modalTranslateY.value = withSpring(-(SCREEN_HEIGHT * 0.3), {
            damping: 25,
            stiffness: 350,
          });
        } else {
          modalHeight.value = withSpring(COMPACT_HEIGHT, {
            damping: 25,
            stiffness: 350,
          });
          modalTranslateY.value = withSpring(0, {
            damping: 25,
            stiffness: 350,
          });
        }
      }
    },
    onFail: () => {
      // Reset to current state
      if (isExpanded.value) {
        modalHeight.value = withSpring(SCREEN_HEIGHT * 0.8, {
          damping: 25,
          stiffness: 350,
        });
        modalTranslateY.value = withSpring(-(SCREEN_HEIGHT * 0.3), {
          damping: 25,
          stiffness: 350,
        });
      } else {
        modalHeight.value = withSpring(SCREEN_HEIGHT * 0.5, {
          damping: 25,
          stiffness: 350,
        });
        modalTranslateY.value = withSpring(0, {
          damping: 25,
          stiffness: 350,
        });
      }
    },
  });

  // Animated styles for the modal content
  const modalAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: modalHeight.value,
      transform: [{ translateY: modalTranslateY.value }],
    };
  });

  // Audio state updates
  useEffect(() => {
    // Initial load
    setActiveTracks(audioManager.getActiveTracks());

    // Listen for audio manager updates
    const handleAudioUpdate = () => {
      setActiveTracks(audioManager.getActiveTracks());
    };

    audioManager.addListener(handleAudioUpdate);

    return () => {
      audioManager.removeListener(handleAudioUpdate);
    };
  }, []);

  // Handle modal visibility
  useEffect(() => {
    if (visible) {
      setIsVisible(true);

      // Reset modal gesture state
      modalTranslateY.value = 0;
      modalHeight.value = SCREEN_HEIGHT * 0.5;
      isExpanded.value = false;

      // Animate in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0, // Slide to bottom position
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!visible && isVisible) {
      handleClose();
    }
  }, [visible]);

  const handleClose = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setIsVisible(false);
      onClose();
    });
  };

  const handleVolumeChange = async (trackId: string, volume: number) => {
    await audioManager.setTrackVolume(trackId, volume);
  };

  const handleStopTrack = async (trackId: string) => {
    await audioManager.removeTrack(trackId);
  };

  const handleStopAll = async () => {
    await audioManager.stopAll();
  };

  // Show all active tracks, not just playing ones
  const displayTracks = activeTracks;
  const playingCount = activeTracks.filter((track) => track.isPlaying).length;

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        {/* Background blur/dim */}
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />

        {/* Swipeable modal with moving background */}
        <Animated.View
          style={[
            styles.modalWrapper,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            <PanGestureHandler
              onGestureEvent={modalGestureHandler}
              activeOffsetY={[-10, 10]}
              failOffsetX={[-50, 50]}
            >
              <Reanimated.View
                style={[styles.modalContainer, modalAnimatedStyle]}
              >
                {/* Header */}
                <View style={styles.header}>
                  <View style={styles.headerContent}>
                    <Text style={styles.title}>Sound Mixer</Text>
                    <Text style={styles.subtitle}>
                      {playingCount} sound{playingCount !== 1 ? "s" : ""}{" "}
                      playing
                      {displayTracks.length > playingCount &&
                        `, ${displayTracks.length - playingCount} paused`}
                    </Text>
                  </View>
                  <View style={styles.headerActions}>
                    <TouchableOpacity
                      style={styles.stopAllButton}
                      onPress={handleStopAll}
                    >
                      <FontAwesome name="stop" size={10} color="white" />
                      <Text style={styles.stopAllText}>Stop All</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={handleClose}
                    >
                      <FontAwesome name="times" size={16} color="#888" />
                    </TouchableOpacity>
                  </View>
                </View>

                {/* Content */}
                <View style={styles.content}>
                  {displayTracks.length === 0 ? (
                    <View style={styles.emptyState}>
                      <FontAwesome name="music" size={48} color="#666" />
                      <Text style={styles.emptyStateTitle}>
                        No sounds loaded
                      </Text>
                      <Text style={styles.emptyStateSubtitle}>
                        Start playing sounds from the library to see them here
                      </Text>
                    </View>
                  ) : (
                    <>
                      {/* Track Mixers */}
                      <ScrollView
                        style={styles.tracksList}
                        showsVerticalScrollIndicator={true}
                        contentContainerStyle={styles.tracksContent}
                        bounces={true}
                        alwaysBounceVertical={false}
                      >
                        {displayTracks.map((track: SoundTrack) => (
                          <SwipeableTrackItem
                            key={track.id}
                            track={track}
                            onRemove={handleStopTrack}
                            onVolumeChange={handleVolumeChange}
                          />
                        ))}
                      </ScrollView>
                    </>
                  )}
                </View>

                {/* Save Mix Button */}
                <View style={styles.footer}>
                  <TouchableOpacity style={styles.saveMixButton}>
                    <FontAwesome name="bookmark" size={16} color="#000" />
                    <Text style={styles.saveMixText}>Save Current Mix</Text>
                  </TouchableOpacity>
                </View>
              </Reanimated.View>
            </PanGestureHandler>
          </GestureHandlerRootView>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  backdrop: {
    flex: 1,
  },
  modalWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: SCREEN_HEIGHT * 0.5, // Match the modal container height
  },
  modalContainer: {
    backgroundColor: "#000000",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: "100%", // Fill the wrapper completely
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  modalContentContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "white",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: "#888",
    fontWeight: "500",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stopAllButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ef4444",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 6,
  },
  stopAllText: {
    color: "white",
    fontSize: 12,
    fontWeight: "600",
  },
  closeButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: "#1a1a1a",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#888",
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },

  tracksList: {
    flex: 1,
  },
  tracksContent: {
    gap: 10,
    paddingBottom: 16,
  },
  trackMixer: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#333",
  },
  trackHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "white",
    marginBottom: 2,
  },
  trackCategory: {
    fontSize: 10,
    color: "#888",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontWeight: "500",
  },
  volumeSection: {
    gap: 4,
  },
  volumeControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  volumeSlider: {
    flex: 1,
    height: 24,
  },
  volumeValue: {
    fontSize: 11,
    fontWeight: "600",
    color: "#fbbf24",
    textAlign: "right",
    minWidth: 35,
  },

  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#333",
  },
  saveMixButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fbbf24",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  saveMixText: {
    color: "#000",
    fontWeight: "600",
    fontSize: 16,
  },
  trackPauseButton: {
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "transparent",
  },
});

export default MixerModal;
