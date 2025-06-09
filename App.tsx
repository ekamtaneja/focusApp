import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { Provider } from "react-redux";
import { store } from "./src/store/store";
import RootNavigator from "./src/navigation/RootNavigator";
import { supabase } from "./src/lib/supabase";
import { useAppDispatch } from "./src/store/hooks";
import { setUser, logout, setLoading } from "./src/store/slices/authSlice";
import "react-native-gesture-handler";

function AppContent() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        dispatch(setUser(session.user));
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
        dispatch(setUser(session.user));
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
