import React, { useEffect } from "react";
import { AppRegistry } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { Provider } from "react-redux";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { store } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";
import { supabase } from "./src/lib/supabase";
import { useAppDispatch } from "./src/store/hooks";
import { setAuth, logout, setLoading } from "./src/store/slices/authSlice";
import { audioManager } from "./src/services/AudioManager";
import "react-native-gesture-handler";

function AppContent() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Configure Google Sign-In
    GoogleSignin.configure({
      iosClientId:
        "1240468307-itnkl9coadreveebjibkq389o4c81419.apps.googleusercontent.com",
      webClientId:
        "1240468307-8us82kpehth6v5smaftb72ocu1s1u3t5.apps.googleusercontent.com",
    });
    console.log("🔧 Google Sign-In configured globally");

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

// Register the main component
AppRegistry.registerComponent("main", () => App);
