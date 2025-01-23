import React, { useState } from 'react';
import { TouchableOpacity, StyleSheet, Text, View } from 'react-native';
import { Audio } from 'expo-av';
import { FontAwesome } from '@expo/vector-icons';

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
  color = '#0284c7'
}: PlayAudioButtonProps) => {
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  async function loadAndPlaySound() {
    try {
      if (!sound) {
        const { sound: newSound } = await Audio.Sound.createAsync(audioSource, {
          shouldPlay: true,
          isLooping: true,
        });
        setSound(newSound);
        setIsPlaying(true);
      }
    } catch (error) {
      console.error('Error loading sound:', error);
    }
  }

  async function handlePress() {
    try {
      if (!sound) {
        await loadAndPlaySound();
      } else {
        if (isPlaying) {
          await sound.pauseAsync();
          setIsPlaying(false);
        } else {
          await sound.playAsync();
          setIsPlaying(true);
        }
      }
    } catch (error) {
      console.error('Error handling sound:', error);
    }
  }

  React.useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[
          styles.button,
          {
            width: size,
            height: size,
            backgroundColor: isPlaying ? '#4338ca' : color
          }
        ]} 
        onPress={handlePress}
        activeOpacity={0.7}
      >
        <FontAwesome 
          name={isPlaying ? 'pause' : 'play'} 
          size={size * 0.4} 
          color="white"
          style={[
            styles.icon,
            !isPlaying && { marginLeft: size * 0.1 }
          ]}
        />
      </TouchableOpacity>
      <Text style={styles.title} numberOfLines={1}>{title}</Text>
      <Text style={styles.category}>{category}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
    padding: 10,
  },
  button: {
    borderRadius: 1000,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    marginBottom: 8,
  },
  icon: {
    textAlign: 'center',
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 2,
    textAlign: 'center',
  },
  category: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  }
});

export default PlayAudioButton;
