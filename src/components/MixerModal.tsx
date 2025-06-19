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
      // Only scale when there's actual movement
      if (Math.abs(event.translationX) > 5) {
        scale.value = withSpring(0.95);
      }
      translateX.value = event.translationX;
      opacity.value = 1 - Math.abs(event.translationX) / 300;
    },
    onEnd: (event) => {
      // Always reset scale to normal
      scale.value = withSpring(1);

      if (
        Math.abs(event.translationX) > 150 ||
        Math.abs(event.velocityX) > 500
      ) {
        // Swipe threshold reached - remove the track
        const direction = event.translationX > 0 ? 300 : -300;
        translateX.value = withTiming(direction, { duration: 300 });
        opacity.value = withTiming(0, { duration: 300 }, () => {
          runOnJS(onRemove)(trackDisplay.id);
        });
      } else {
        // Spring back to original position
        translateX.value = withSpring(0);
        opacity.value = withSpring(1);
      }
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: translateX.value }, { scale: scale.value }],
      opacity: opacity.value,
    };
  });

  return (
    <PanGestureHandler onGestureEvent={gestureHandler}>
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
                backgroundColor: trackDisplay.isPlaying ? "#fef3c7" : "#dcfce7",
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
              color={trackDisplay.isPlaying ? "#f59e0b" : "#10b981"}
            />
          </TouchableOpacity>
        </View>

        {/* Volume Control */}
        <View style={styles.volumeSection}>
          <Text style={styles.volumeLabel}>Volume</Text>
          <View style={styles.volumeControl}>
            <FontAwesome name="volume-down" size={14} color="#64748b" />
            <Slider
              style={styles.volumeSlider}
              minimumValue={0}
              maximumValue={1}
              value={trackDisplay.volume}
              onValueChange={(volume) =>
                onVolumeChange(trackDisplay.id, volume)
              }
              minimumTrackTintColor="#3b82f6"
              maximumTrackTintColor="#e2e8f0"
              thumbTintColor="#3b82f6"
            />
            <FontAwesome name="volume-up" size={14} color="#64748b" />
          </View>
          <Text style={styles.volumeValue}>
            {Math.round(trackDisplay.volume * 100)}%
          </Text>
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
  const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;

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

        {/* Fixed half-screen modal */}
        <Animated.View
          style={[
            styles.modalContainer,
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <GestureHandlerRootView style={{ flex: 1 }}>
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <Text style={styles.title}>Sound Mixer</Text>
                <Text style={styles.subtitle}>
                  {playingCount} sound{playingCount !== 1 ? "s" : ""} playing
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
                  <FontAwesome name="times" size={16} color="#64748b" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Content */}
            <View style={styles.content}>
              {displayTracks.length === 0 ? (
                <View style={styles.emptyState}>
                  <FontAwesome name="music" size={48} color="#94a3b8" />
                  <Text style={styles.emptyStateTitle}>No sounds loaded</Text>
                  <Text style={styles.emptyStateSubtitle}>
                    Start playing sounds from the library to see them here
                  </Text>
                </View>
              ) : (
                <>
                  {/* Track Mixers */}
                  <ScrollView
                    style={styles.tracksList}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.tracksContent}
                  >
                    {displayTracks.slice(0, 3).map((track: SoundTrack) => (
                      <SwipeableTrackItem
                        key={track.id}
                        track={track}
                        onRemove={handleStopTrack}
                        onVolumeChange={handleVolumeChange}
                      />
                    ))}

                    {displayTracks.length > 3 && (
                      <View style={styles.moreTracksIndicator}>
                        <Text style={styles.moreTracksText}>
                          +{displayTracks.length - 3} more track
                          {displayTracks.length - 3 !== 1 ? "s" : ""} loaded
                        </Text>
                        <Text style={styles.moreTracksSubtext}>
                          Remove some tracks to see more controls
                        </Text>
                      </View>
                    )}
                  </ScrollView>
                </>
              )}
            </View>

            {/* Save Mix Button */}
            <View style={styles.footer}>
              <TouchableOpacity style={styles.saveMixButton}>
                <FontAwesome name="bookmark" size={16} color="white" />
                <Text style={styles.saveMixText}>Save Current Mix</Text>
              </TouchableOpacity>
            </View>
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
  modalContainer: {
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: SCREEN_HEIGHT * 0.5, // Fixed half screen
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: -4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    color: "#64748b",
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
    backgroundColor: "#f8fafc",
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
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
    color: "#64748b",
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: "#94a3b8",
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
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  trackHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 10,
  },
  trackInfo: {
    flex: 1,
  },
  trackTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 2,
  },
  trackCategory: {
    fontSize: 10,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    fontWeight: "500",
  },
  volumeSection: {
    gap: 6,
  },
  volumeLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: "#374151",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  volumeControl: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  volumeSlider: {
    flex: 1,
    height: 28,
  },
  volumeValue: {
    fontSize: 11,
    fontWeight: "600",
    color: "#3b82f6",
    textAlign: "center",
    minWidth: 30,
  },
  moreTracksIndicator: {
    padding: 16,
    alignItems: "center",
    backgroundColor: "#f1f5f9",
    borderRadius: 12,
  },
  moreTracksText: {
    fontSize: 14,
    color: "#64748b",
    fontWeight: "500",
  },
  moreTracksSubtext: {
    fontSize: 12,
    color: "#94a3b8",
    textAlign: "center",
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: "#f1f5f9",
  },
  saveMixButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#3b82f6",
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  saveMixText: {
    color: "white",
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
