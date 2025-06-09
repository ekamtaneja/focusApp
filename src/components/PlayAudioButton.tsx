import React, { useState, useEffect } from "react";
import { TouchableOpacity, StyleSheet, Text, View } from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { audioManager, SoundTrack } from "../services/AudioManager";
import { getAssetUri } from "../utils/assetHelpers";

interface PlayAudioButtonProps {
  audioSource: any;
  title: string;
  category?: string;
  size?: number;
  color?: string;
}

const PlayAudioButton = ({
  audioSource,
  title,
  category = "Ambient",
  size = 50,
  color = "#0284c7",
}: PlayAudioButtonProps) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Generate unique track ID
  const trackId = `track_${title.replace(/\s+/g, "_").toLowerCase()}`;

  useEffect(() => {
    // Check if track is already playing on component mount
    const existingTrack = audioManager.getTrack(trackId);
    if (existingTrack) {
      setIsPlaying(existingTrack.isPlaying);
    }

    // Listen for audio manager updates
    const handleAudioUpdate = () => {
      const updatedTrack = audioManager.getTrack(trackId);
      if (updatedTrack) {
        setIsPlaying(updatedTrack.isPlaying);
      } else {
        // Track was removed
        setIsPlaying(false);
      }
    };

    audioManager.addListener(handleAudioUpdate);

    return () => {
      audioManager.removeListener(handleAudioUpdate);
    };
  }, [trackId]);

  const getAssetUrl = async (source: any): Promise<string> => {
    try {
      return await getAssetUri(source);
    } catch (error) {
      console.error("Failed to get asset URL:", error);
      throw error;
    }
  };

  async function handlePress() {
    if (isLoading) return;

    try {
      setIsLoading(true);

      const existingTrack = audioManager.getTrack(trackId);

      if (!existingTrack) {
        // Create new track
        const assetUrl = await getAssetUrl(audioSource);
        const newTrack: SoundTrack = {
          id: trackId,
          title,
          url: assetUrl,
          category: category || "Ambient",
          isPlaying: false,
          volume: 1.0,
        };

        await audioManager.addTrack(newTrack);
        await audioManager.playTrack(trackId);
        setIsPlaying(true);
      } else {
        // Toggle existing track
        if (existingTrack.isPlaying) {
          await audioManager.pauseTrack(trackId);
          setIsPlaying(false);
        } else {
          await audioManager.playTrack(trackId);
          setIsPlaying(true);
        }
      }
    } catch (error) {
      console.error("Error handling audio:", error);
    } finally {
      setIsLoading(false);
    }
  }

  const getButtonColor = () => {
    if (isLoading) return "#94a3b8";
    if (isPlaying) return "#4338ca";
    return color;
  };

  const getIconName = () => {
    if (isLoading) return "refresh";
    return isPlaying ? "pause" : "play";
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            width: size,
            height: size,
            backgroundColor: getButtonColor(),
          },
        ]}
        onPress={handlePress}
        activeOpacity={0.7}
        disabled={isLoading}
      >
        <FontAwesome
          name={getIconName()}
          size={size * 0.4}
          color="white"
          style={[
            styles.icon,
            !isPlaying && !isLoading && { marginLeft: size * 0.1 },
          ]}
        />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Text style={styles.category}>{category}</Text>
      {isPlaying && (
        <View style={styles.playingIndicator}>
          <FontAwesome name="circle" size={8} color="#22c55e" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    width: "100%",
    padding: 10,
    position: "relative",
  },
  button: {
    borderRadius: 1000,
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 8,
  },
  icon: {
    textAlign: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1e293b",
    marginBottom: 2,
    textAlign: "center",
  },
  category: {
    fontSize: 12,
    color: "#64748b",
    textAlign: "center",
  },
  playingIndicator: {
    position: "absolute",
    top: 5,
    right: 5,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 2,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
});

export default PlayAudioButton;
