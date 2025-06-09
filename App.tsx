import React, { useEffect } from "react";
import { AppRegistry } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { Provider } from "react-redux";
import TrackPlayer from "react-native-track-player";
import { store } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";
import { supabase } from "./src/lib/supabase";
import { useAppDispatch } from "./src/store/hooks";
import { setAuth, logout, setLoading } from "./src/store/slices/authSlice";
import { audioManager } from "./src/services/AudioManager";
import TrackPlayerService from "./src/services/TrackPlayerService";
import "react-native-gesture-handler";

function AppContent() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Initialize audio manager
    audioManager.initialize().catch(console.error);

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        dispatch(setAuth({ user: session.user, session }));
      } else {
        dispatch(logout());
      }
      dispatch(setLoading(false));
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        console.log("🔄 Auth state change: SIGNED_IN", session.user.email);
        dispatch(setAuth({ user: session.user, session }));
      } else {
        console.log("🔄 Auth state change: SIGNED_OUT no user");
        dispatch(logout());
      }
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  return (
    <NavigationContainer>
      <RootNavigator />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

// Register TrackPlayer service
TrackPlayer.registerPlaybackService(() => TrackPlayerService);

// Register the main component
AppRegistry.registerComponent("main", () => App);
