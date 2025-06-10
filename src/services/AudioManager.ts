import { Audio, InterruptionModeIOS, InterruptionModeAndroid } from "expo-av";

export interface SoundTrack {
  id: string;
  title: string;
  url: string;
  category: string;
  isPlaying: boolean;
  volume: number;
  // Future: 2D control parameters
  effectParams?: {
    x: number; // -1 to 1 (Chill to Upbeat)
    y: number; // -1 to 1 (Softer to Rougher)
  };
}

export interface Mix {
  id: string;
  name: string;
  tracks: SoundTrack[];
  createdAt: Date;
  userId?: string;
}

// Event listener type
type AudioManagerListener = () => void;

class AudioManager {
  private activeTracks: Map<string, SoundTrack> = new Map();
  private soundInstances: Map<string, Audio.Sound> = new Map();
  private isInitialized = false;
  private listeners: Set<AudioManagerListener> = new Set();

  // Add event listener system
  addListener(listener: AudioManagerListener) {
    this.listeners.add(listener);
  }

  removeListener(listener: AudioManagerListener) {
    this.listeners.delete(listener);
  }

  private notifyListeners() {
    this.listeners.forEach((listener) => listener());
  }

  async initialize() {
    if (this.isInitialized) return;

    try {
      // Set audio mode for mixing multiple sounds
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        interruptionModeIOS: InterruptionModeIOS.DoNotMix,
        playsInSilentModeIOS: true,
        shouldDuckAndroid: false,
        interruptionModeAndroid: InterruptionModeAndroid.DoNotMix,
        playThroughEarpieceAndroid: false,
        staysActiveInBackground: true,
      });

      this.isInitialized = true;
      console.log("🎵 AudioManager initialized successfully");
    } catch (error) {
      console.error("❌ Failed to initialize AudioManager:", error);
    }
  }

  async addTrack(track: SoundTrack): Promise<void> {
    try {
      if (!this.isInitialized) await this.initialize();

      // Create new Audio.Sound instance
      const { sound } = await Audio.Sound.createAsync(
        { uri: track.url },
        {
          shouldPlay: false,
          isLooping: true,
          volume: track.volume,
        },
      );

      // Store both track data and sound instance
      this.activeTracks.set(track.id, { ...track, isPlaying: false });
      this.soundInstances.set(track.id, sound);

      console.log(`🎵 Added track: ${track.title}`);
    } catch (error) {
      console.error(`❌ Failed to add track ${track.title}:`, error);
    }
  }

  async playTrack(trackId: string): Promise<void> {
    try {
      const track = this.activeTracks.get(trackId);
      const sound = this.soundInstances.get(trackId);

      if (!track || !sound) return;

      await sound.playAsync();

      // Update local state
      track.isPlaying = true;
      this.activeTracks.set(trackId, track);

      console.log(`▶️ Playing: ${track.title}`);
      this.notifyListeners();
    } catch (error) {
      console.error(`❌ Failed to play track ${trackId}:`, error);
    }
  }

  async pauseTrack(trackId: string): Promise<void> {
    try {
      const track = this.activeTracks.get(trackId);
      const sound = this.soundInstances.get(trackId);

      if (!track || !sound) return;

      await sound.pauseAsync();

      // Update local state
      track.isPlaying = false;
      this.activeTracks.set(trackId, track);

      console.log(`⏸️ Paused: ${track.title}`);
      this.notifyListeners();
    } catch (error) {
      console.error(`❌ Failed to pause track ${trackId}:`, error);
    }
  }

  async setTrackVolume(trackId: string, volume: number): Promise<void> {
    try {
      const track = this.activeTracks.get(trackId);
      const sound = this.soundInstances.get(trackId);

      if (!track || !sound) return;

      await sound.setVolumeAsync(Math.max(0, Math.min(1, volume)));

      // Update local state
      track.volume = volume;
      this.activeTracks.set(trackId, track);

      this.notifyListeners();
    } catch (error) {
      console.error(`❌ Failed to set volume for track ${trackId}:`, error);
    }
  }

  // Future: 2D Control Square Implementation
  async updateEffectParams(
    trackId: string,
    x: number,
    y: number,
  ): Promise<void> {
    const track = this.activeTracks.get(trackId);
    if (!track) return;

    // Update effect parameters
    track.effectParams = { x, y };
    this.activeTracks.set(trackId, track);

    // TODO: Apply real-time audio effects based on x,y coordinates
    // This will require native audio processing modules
    console.log(`🎛️ Effect params updated for ${track.title}: x=${x}, y=${y}`);
  }

  async removeTrack(trackId: string): Promise<void> {
    try {
      const track = this.activeTracks.get(trackId);
      const sound = this.soundInstances.get(trackId);

      if (!track) return;

      // Stop and unload the sound if it exists
      if (sound) {
        try {
          await sound.stopAsync();
          await sound.unloadAsync();
        } catch (soundError) {
          console.warn(`⚠️ Failed to stop/unload sound: ${soundError}`);
        }
        this.soundInstances.delete(trackId);
      }

      // Remove from local state
      this.activeTracks.delete(trackId);
      console.log(`🗑️ Removed track: ${track.title}`);
      this.notifyListeners();
    } catch (error) {
      console.error(`❌ Failed to remove track ${trackId}:`, error);
    }
  }

  async stopAll(): Promise<void> {
    try {
      // Stop all sound instances
      for (const [trackId, sound] of this.soundInstances) {
        try {
          await sound.stopAsync();
          await sound.unloadAsync();
        } catch (soundError) {
          console.warn(`⚠️ Failed to stop sound ${trackId}: ${soundError}`);
        }
      }

      // Clear all maps
      this.soundInstances.clear();
      this.activeTracks.clear();

      console.log("⏹️ Stopped all tracks");
      this.notifyListeners();
    } catch (error) {
      console.error("❌ Failed to stop all tracks:", error);
    }
  }

  getActiveTracks(): SoundTrack[] {
    return Array.from(this.activeTracks.values());
  }

  getTrack(trackId: string): SoundTrack | undefined {
    return this.activeTracks.get(trackId);
  }

  // Mix Management (Future: Save to Supabase)
  createMix(name: string): Mix {
    return {
      id: Date.now().toString(),
      name,
      tracks: this.getActiveTracks(),
      createdAt: new Date(),
    };
  }

  async loadMix(mix: Mix): Promise<void> {
    // Clear current tracks
    await this.stopAll();

    // Load mix tracks
    for (const track of mix.tracks) {
      await this.addTrack(track);
      if (track.isPlaying) {
        await this.playTrack(track.id);
      }
      await this.setTrackVolume(track.id, track.volume);
    }

    console.log(`🎵 Loaded mix: ${mix.name}`);
  }
}

export const audioManager = new AudioManager();
