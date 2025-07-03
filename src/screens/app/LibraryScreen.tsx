import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  TextInput,
} from "react-native";
import React, { useState, useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import PlayAudioButton from "../../components/PlayAudioButton";
import MixerModal from "../../components/MixerModal";
import { FontAwesome } from "@expo/vector-icons";
import { audioManager } from "../../services/AudioManager";
import { AppTabsParamList } from "../../navigation/AppTabs";
import { useAppSelector } from "../../store/hooks";

const { height: screenHeight } = Dimensions.get("window");

// Dynamic bottom padding based on screen size
const getBottomPadding = () => {
  const baseTabBarHeight = 60; // Floating tab bar height
  const baseClearance = 40; // Bottom position of tab bar
  const safetyMargin = 15; // Reduced extra space for comfort
  const dynamicAdjustment = screenHeight * 0.008; // Reduced to 0.8% of screen height for scaling

  return baseTabBarHeight + baseClearance + safetyMargin + dynamicAdjustment;
};

// Dynamic mixer button position
const getMixerButtonPosition = () => {
  return getBottomPadding() + 10; // Slightly above the scroll content padding
};

type SoundCategory = "All" | "Nature" | "Ambient" | "White Noise";

interface Sound {
  id: string;
  title: string;
  source: any;
  category: string;
}

type LibraryScreenNavigationProp = BottomTabNavigationProp<
  AppTabsParamList,
  "Library"
>;

interface LibraryScreenProps {
  onProfilePress?: () => void;
}

export default function LibraryScreen({ onProfilePress }: LibraryScreenProps) {
  const navigation = useNavigation<LibraryScreenNavigationProp>();
  const { user } = useAppSelector((state) => state.auth);
  const [selectedCategory, setSelectedCategory] =
    useState<SoundCategory>("All");
  const [showMixer, setShowMixer] = useState(false);
  const [activeTracksCount, setActiveTracksCount] = useState(0);
  const [playingTracksCount, setPlayingTracksCount] = useState(0);
  const [searchText, setSearchText] = useState("");

  // Get user's first initial for profile button
  const userInitial = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "U";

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

  // Filter sounds based on category and search text
  const filteredSounds = soundLibrary.filter((sound) => {
    const matchesCategory =
      selectedCategory === "All" || sound.category === selectedCategory;
    const matchesSearch =
      searchText === "" ||
      sound.title.toLowerCase().includes(searchText.toLowerCase()) ||
      sound.category.toLowerCase().includes(searchText.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileButton} onPress={onProfilePress}>
          <Text style={styles.profileInitial}>{userInitial}</Text>
        </TouchableOpacity>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#666"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder=""
            placeholderTextColor="#666"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Library Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Your Library</Text>
        <Text style={styles.subtitle}>{filteredSounds.length} sounds</Text>
      </View>

      {/* Category Filter */}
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

      {/* Sounds Grid */}
      <ScrollView
        style={styles.soundsContainer}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContentContainer}
      >
        {filteredSounds.length > 0 ? (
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
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="musical-notes-outline" size={48} color="#666" />
            <Text style={styles.emptyStateTitle}>No sounds found</Text>
            <Text style={styles.emptyStateSubtitle}>
              Try adjusting your search or category filter
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Mixer Button - show when any tracks are loaded (playing or paused) */}
      {activeTracksCount > 0 && (
        <TouchableOpacity
          style={styles.mixerButton}
          onPress={() => setShowMixer(true)}
        >
          <FontAwesome name="sliders" size={20} color="#000000" />
          <Text style={styles.mixerButtonText}>
            Mixer ({playingTracksCount}/{activeTracksCount})
          </Text>
        </TouchableOpacity>
      )}

      {/* Mixer Modal */}
      <MixerModal visible={showMixer} onClose={() => setShowMixer(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 16,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fbbf24",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitial: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 40,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#1a1a1a",
    alignItems: "center",
    justifyContent: "center",
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: "white",
    fontSize: 16,
  },
  titleContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#ffffff",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  categoryScroll: {
    maxHeight: 50,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 12,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#1a1a1a",
    borderWidth: 1,
    borderColor: "#333",
  },
  categoryButtonActive: {
    backgroundColor: "#ffffff",
    borderColor: "#ffffff",
  },
  categoryButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "500",
  },
  categoryButtonTextActive: {
    color: "#000000",
  },
  soundsContainer: {
    flex: 1,
  },
  scrollContentContainer: {
    paddingBottom: getBottomPadding(),
    paddingHorizontal: 16,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  soundItem: {
    width: "48%",
    marginBottom: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#ffffff",
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateSubtitle: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  mixerButton: {
    position: "absolute",
    bottom: getMixerButtonPosition(),
    right: 20,
    backgroundColor: "#ffffff",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    gap: 8,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  mixerButtonText: {
    color: "#000000",
    fontSize: 14,
    fontWeight: "600",
  },
});
