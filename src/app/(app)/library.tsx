import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import React, { useState } from "react";
import PlayAudioButton from "../../components/PlayAudioButton";

type SoundCategory = "All" | "Nature" | "Ambient" | "White Noise";

interface Sound {
  id: string;
  title: string;
  source: any;
  category: string;
}

export default function Library() {
  const [selectedCategory, setSelectedCategory] =
    useState<SoundCategory>("All");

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
      title: "Forest Kids",
      source: require("../../assets/audio/kids_in_forest.wav"),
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
                size={70}
              />
            </View>
          ))}
        </View>
      </ScrollView>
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
    maxHeight: 50,
    marginBottom: 20,
  },
  categoryContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: "#0284c7",
  },
  categoryButtonText: {
    color: "#64748b",
    fontWeight: "600",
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
    paddingHorizontal: 10,
    gap: 10,
  },
  soundItem: {
    width: "33.33%",
    aspectRatio: 1,
  },
});
