import TrackPlayer, { Event, RepeatMode } from "react-native-track-player";

export default async function TrackPlayerService() {
  TrackPlayer.addEventListener(Event.RemotePlay, () => TrackPlayer.play());
  TrackPlayer.addEventListener(Event.RemotePause, () => TrackPlayer.pause());
  TrackPlayer.addEventListener(Event.RemoteStop, () => TrackPlayer.stop());

  // Set repeat mode for continuous looping (good for soundscapes)
  await TrackPlayer.setRepeatMode(RepeatMode.Queue);
}
