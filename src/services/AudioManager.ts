import TrackPlayer, {
  Capability,
  State,
  Event,
  AppKilledPlaybackBehavior,
  Track,
} from "react-native-track-player";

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
      await TrackPlayer.setupPlayer();

      await TrackPlayer.updateOptions({
        android: {
          appKilledPlaybackBehavior:
            AppKilledPlaybackBehavior.StopPlaybackAndRemoveNotification,
        },
        capabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.Stop,
          Capability.SeekTo,
        ],
        compactCapabilities: [
          Capability.Play,
          Capability.Pause,
          Capability.Stop,
        ],
        progressUpdateEventInterval: 1,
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

      // Convert local asset to track format
      const trackToAdd: Track = {
        id: track.id,
        url: track.url,
        title: track.title,
        artist: track.category,
        duration: 0, // Will be auto-detected
      };

      await TrackPlayer.add(trackToAdd);
      this.activeTracks.set(track.id, { ...track, isPlaying: false });

      console.log(`🎵 Added track: ${track.title}`);
    } catch (error) {
      console.error(`❌ Failed to add track ${track.title}:`, error);
    }
  }

  async playTrack(trackId: string): Promise<void> {
    try {
      const track = this.activeTracks.get(trackId);
      if (!track) return;

      await TrackPlayer.play();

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
      if (!track) return;

      await TrackPlayer.pause();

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
      if (!track) return;

      await TrackPlayer.setVolume(Math.max(0, Math.min(1, volume)));

      // Update local state
      track.volume = volume;
      this.activeTracks.set(trackId, track);

      // Removed verbose volume logging to keep terminal clean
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
      if (!track) return;

      // First stop the track if it's playing
      if (track.isPlaying) {
        await TrackPlayer.pause();
      }

      // Remove from TrackPlayer queue - need to find the index first
      try {
        const queue = await TrackPlayer.getQueue();
        const trackIndex = queue.findIndex((t) => t.id === trackId);
        if (trackIndex !== -1) {
          await TrackPlayer.remove(trackIndex);
        }
      } catch (removeError) {
        // If removal fails, just log it but continue with local cleanup
        console.warn(`⚠️ Failed to remove track from queue: ${removeError}`);
      }

      // Always remove from local state
      this.activeTracks.delete(trackId);
      console.log(`🗑️ Removed track: ${track.title}`);
      this.notifyListeners();
    } catch (error) {
      console.error(`❌ Failed to remove track ${trackId}:`, error);
    }
  }

  async stopAll(): Promise<void> {
    try {
      await TrackPlayer.stop();

      // Clear all tracks from TrackPlayer
      try {
        await TrackPlayer.reset();
      } catch (resetError) {
        console.warn(`⚠️ Failed to reset TrackPlayer: ${resetError}`);
      }

      // Update all local states to not playing and clear the map
      for (const [id, track] of this.activeTracks) {
        track.isPlaying = false;
      }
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
    await TrackPlayer.reset();
    this.activeTracks.clear();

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
