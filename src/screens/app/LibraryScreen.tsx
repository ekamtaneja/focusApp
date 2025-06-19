import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import React, { useState, useEffect } from "react";
import PlayAudioButton from "../../components/PlayAudioButton";
import MixerModal from "../../components/MixerModal";
import { FontAwesome } from "@expo/vector-icons";
import { audioManager } from "../../services/AudioManager";

type SoundCategory = "All" | "Nature" | "Ambient" | "White Noise";

interface Sound {
  id: string;
  title: string;
  source: any;
  category: string;
}

export default function LibraryScreen() {
  const [selectedCategory, setSelectedCategory] =
    useState<SoundCategory>("All");
  const [showMixer, setShowMixer] = useState(false);
  const [activeTracksCount, setActiveTracksCount] = useState(0);
  const [playingTracksCount, setPlayingTracksCount] = useState(0);

  useEffect(() => {
    // Listen for audio manager updates to show/hide mixer button
    const handleAudioUpdate = () => {
      const activeTracks = audioManager.getActiveTracks();
      const playingCount = activeTracks.filter(
        (track) => track.isPlaying,
      ).length;
      setActiveTracksCount(activeTracks.length);
      setPlayingTracksCount(playingCount);
    };

    audioManager.addListener(handleAudioUpdate);

    // Initial load
    handleAudioUpdate();

    return () => {
      audioManager.removeListener(handleAudioUpdate);
    };
  }, []);

  const soundLibrary: Sound[] = [
    {
      id: "1",
      title: "Door Opening",
      source: require("../../assets/audio/door_front_opening.wav"),
      category: "Ambient",
    },
    {
      id: "2",
      title: "Ballet Class",
      source: require("../../assets/audio/ballet_class.wav"),
      category: "Ambient",
    },
    {
      id: "3",
      title: "Forest Birds",
      source: require("../../assets/audio/forest-birds.mp3"),
      category: "Nature",
    },
    {
      id: "4",
      title: "Can Opening",
      source: require("../../assets/audio/open_can.wav"),
      category: "White Noise",
    },
    {
      id: "5",
      title: "Stapler",
      source: require("../../assets/audio/stapler.wav"),
      category: "White Noise",
    },
    {
      id: "6",
      title: "UI Sounds",
      source: require("../../assets/audio/uiuiui.wav"),
      category: "Ambient",
    },
    {
      id: "7",
      title: "Nature Birds",
      source: require("../../assets/audio/nature-birds.mp3"),
      category: "Nature",
    },
    {
      id: "8",
      title: "Rain",
      source: require("../../assets/audio/rain.mp3"),
      category: "Nature",
    },
  ];

  const categories: SoundCategory[] = [
    "All",
    "Nature",
    "Ambient",
    "White Noise",
  ];

  const filteredSounds =
    selectedCategory === "All"
      ? soundLibrary
      : soundLibrary.filter((sound) => sound.category === selectedCategory);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Sound Library</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.categoryScroll}
        contentContainerStyle={styles.categoryContainer}
      >
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            style={[
              styles.categoryButton,
              selectedCategory === category && styles.categoryButtonActive,
            ]}
            onPress={() => setSelectedCategory(category)}
          >
            <Text
              style={[
                styles.categoryButtonText,
                selectedCategory === category &&
                  styles.categoryButtonTextActive,
              ]}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView
        style={styles.soundsContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          {filteredSounds.map((sound) => (
            <View key={sound.id} style={styles.soundItem}>
              <PlayAudioButton
                audioSource={sound.source}
                title={sound.title}
                category={sound.category}
              />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Mixer Button - show when any tracks are loaded (playing or paused) */}
      {activeTracksCount > 0 && (
        <TouchableOpacity
          style={styles.mixerButton}
          onPress={() => setShowMixer(true)}
        >
          <FontAwesome name="sliders" size={20} color="white" />
          <Text style={styles.mixerButtonText}>
            Mixer ({playingTracksCount}/{activeTracksCount})
          </Text>
        </TouchableOpacity>
      )}

      {/* Mixer Modal */}
      <MixerModal visible={showMixer} onClose={() => setShowMixer(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 16,
    color: "#0284c7",
  },
  categoryScroll: {
    maxHeight: 44,
    marginBottom: 20,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: "#f1f5f9",
    marginRight: 8,
    minHeight: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryButtonActive: {
    backgroundColor: "#0284c7",
  },
  categoryButtonText: {
    color: "#64748b",
    fontWeight: "600",
    fontSize: 14,
    textAlign: "center",
  },
  categoryButtonTextActive: {
    color: "#fff",
  },
  soundsContainer: {
    flex: 1,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    justifyContent: "space-between",
  },
  soundItem: {
    width: "48%",
    aspectRatio: 1,
    marginBottom: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  mixerButton: {
    position: "absolute",
    bottom: 15, // Almost flush with the tab bar
    left: 20,
    right: 20,
    backgroundColor: "#0284c7",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 12,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    gap: 8,
  },
  mixerButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "700",
  },
});
