import { useEffect } from "react";
import { Slot, Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../store/store";
import { supabase } from "../lib/supabase";
import { useAppDispatch } from "../store/hooks";
import { setAuth, setLoading } from "../store/slices/authSlice";

// Auth listener component (needs to be inside Provider)
function AuthListener() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch(setAuth({ user: session?.user || null, session }));
    });

    // Listen for auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      console.log(
        "🔄 Auth state change:",
        event,
        session?.user?.email || "no user",
      );
      dispatch(setAuth({ user: session?.user || null, session }));
    });

    return () => subscription.unsubscribe();
  }, [dispatch]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(app)" />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <AuthListener />
    </Provider>
  );
}
