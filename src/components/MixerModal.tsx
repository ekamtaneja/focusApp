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
import { PanGestureHandler, State } from "react-native-gesture-handler";
import { audioManager, SoundTrack } from "../services/AudioManager";
import { FontAwesome } from "@expo/vector-icons";
import Slider from "@react-native-community/slider";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

interface MixerModalProps {
  visible: boolean;
  onClose: () => void;
}

const MixerModal = ({ visible, onClose }: MixerModalProps) => {
  const [activeTracks, setActiveTracks] = useState<SoundTrack[]>([]);
  const [slideAnim] = useState(new Animated.Value(SCREEN_HEIGHT));
  const [fadeAnim] = useState(new Animated.Value(0));
  const [isVisible, setIsVisible] = useState(visible);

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

  useEffect(() => {
    if (visible) {
      setIsVisible(true);
      // Parallel animations for open
      Animated.parallel([
        // Slide up animation - less springy
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
        // Fade in background
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!visible && isVisible) {
      // Only handle close if we're actually closing (not initial false state)
      // Parallel animations for close
      Animated.parallel([
        // Slide down animation - less springy
        Animated.spring(slideAnim, {
          toValue: SCREEN_HEIGHT,
          useNativeDriver: true,
          tension: 80,
          friction: 12,
        }),
        // Quick fade out background
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Hide modal only after animation completes
        setIsVisible(false);
      });
    }
  }, [visible, isVisible]);

  const handleClose = () => {
    // Use faster timing animation for better UX
    Animated.parallel([
      // Use timing instead of spring for predictable duration
      Animated.timing(slideAnim, {
        toValue: SCREEN_HEIGHT,
        duration: 300,
        useNativeDriver: true,
      }),
      // Quick fade out background
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Call parent's onClose after animation completes
      setIsVisible(false);
      onClose();
    });
  };

  const gestureState = React.useRef({ isGesturing: false });

  const onGestureEvent = Animated.event(
    [{ nativeEvent: { translationY: slideAnim } }],
    {
      useNativeDriver: true,
      listener: (event: any) => {
        const { translationY } = event.nativeEvent;
        // Only allow downward movement during gesture
        if (translationY < 0) {
          slideAnim.setValue(0);
        }
      },
    },
  );

  const onHandlerStateChange = (event: any) => {
    const { translationY, velocityY, state } = event.nativeEvent;

    if (state === State.BEGAN) {
      gestureState.current.isGesturing = true;
    } else if (state === State.END || state === State.CANCELLED) {
      gestureState.current.isGesturing = false;

      // Determine if we should close or snap back
      const shouldClose = translationY > 100 || velocityY > 800;

      if (shouldClose) {
        // Close the modal
        handleClose();
      } else {
        // Snap back to original position with faster timing
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }
    }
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

  const playingTracks = activeTracks.filter((track) => track.isPlaying);

  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="none"
      onRequestClose={handleClose}
    >
      <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={handleClose}
        />
        <Animated.View
          style={[
            styles.modalContainer,
            {
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* Swipeable Header Area */}
          <PanGestureHandler
            onGestureEvent={onGestureEvent}
            onHandlerStateChange={onHandlerStateChange}
            maxPointers={1}
          >
            <Animated.View style={styles.headerContainer}>
              {/* Handle bar */}
              <View style={styles.handleBar} />

              {/* Header */}
              <View style={styles.header}>
                <Text style={styles.title}>Sound Mixer</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleClose}
                >
                  <FontAwesome name="times" size={20} color="#64748b" />
                </TouchableOpacity>
              </View>
            </Animated.View>
          </PanGestureHandler>

          {/* Content */}
          <View style={styles.content}>
            {playingTracks.length === 0 ? (
              <View style={styles.emptyState}>
                <FontAwesome name="music" size={60} color="#cbd5e1" />
                <Text style={styles.emptyStateText}>No sounds playing</Text>
                <Text style={styles.emptyStateSubtext}>
                  Start playing sounds to see them here
                </Text>
              </View>
            ) : (
              <>
                <View style={styles.mixerHeader}>
                  <Text style={styles.mixerTitle}>
                    Current Mix ({playingTracks.length} sound
                    {playingTracks.length !== 1 ? "s" : ""})
                  </Text>
                  <TouchableOpacity
                    style={styles.stopAllButton}
                    onPress={handleStopAll}
                  >
                    <FontAwesome name="stop" size={14} color="white" />
                    <Text style={styles.stopAllText}>Stop All</Text>
                  </TouchableOpacity>
                </View>

                <ScrollView
                  style={styles.tracksList}
                  showsVerticalScrollIndicator={false}
                >
                  {playingTracks.map((track) => (
                    <View key={track.id} style={styles.trackItem}>
                      <View style={styles.trackInfo}>
                        <Text style={styles.trackTitle}>{track.title}</Text>
                        <Text style={styles.trackCategory}>
                          {track.category}
                        </Text>
                      </View>

                      <View style={styles.trackControls}>
                        <View style={styles.volumeControl}>
                          <FontAwesome
                            name="volume-down"
                            size={14}
                            color="#64748b"
                          />
                          <Slider
                            style={styles.volumeSlider}
                            minimumValue={0}
                            maximumValue={1}
                            value={track.volume}
                            onValueChange={(value) =>
                              handleVolumeChange(track.id, value)
                            }
                            minimumTrackTintColor="#0284c7"
                            maximumTrackTintColor="#e2e8f0"
                            thumbStyle={styles.sliderThumb}
                          />
                          <FontAwesome
                            name="volume-up"
                            size={14}
                            color="#64748b"
                          />
                        </View>

                        <TouchableOpacity
                          style={styles.stopButton}
                          onPress={() => handleStopTrack(track.id)}
                        >
                          <FontAwesome name="times" size={14} color="#ef4444" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  ))}
                </ScrollView>

                <View style={styles.mixActions}>
                  <TouchableOpacity style={styles.saveMixButton}>
                    <FontAwesome name="save" size={16} color="white" />
                    <Text style={styles.saveMixText}>Save Mix</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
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
    backgroundColor: "#fff",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: SCREEN_HEIGHT * 0.8,
    minHeight: SCREEN_HEIGHT * 0.4,
  },
  headerContainer: {
    // Container for the swipeable header area
  },
  handleBar: {
    width: 40,
    height: 4,
    backgroundColor: "#d1d5db",
    borderRadius: 2,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
  },
  closeButton: {
    padding: 4,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#64748b",
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#94a3b8",
    textAlign: "center",
  },
  mixerHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  mixerTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1e293b",
  },
  stopAllButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#ef4444",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    gap: 4,
  },
  stopAllText: {
    color: "white",
    fontWeight: "600",
    fontSize: 12,
  },
  tracksList: {
    flex: 1,
  },
  trackItem: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  trackInfo: {
    marginBottom: 12,
  },
  trackTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 4,
  },
  trackCategory: {
    fontSize: 11,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  trackControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  volumeControl: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 10,
  },
  volumeSlider: {
    flex: 1,
    height: 25,
    marginHorizontal: 8,
  },
  sliderThumb: {
    backgroundColor: "#0284c7",
    width: 14,
    height: 14,
  },
  stopButton: {
    padding: 6,
    borderRadius: 4,
    backgroundColor: "#fee2e2",
  },
  mixActions: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#e2e8f0",
  },
  saveMixButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#22c55e",
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  saveMixText: {
    color: "white",
    fontWeight: "600",
    fontSize: 14,
  },
});

export default MixerModal;
