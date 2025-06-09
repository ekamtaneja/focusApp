import { Tabs } from "expo-router";
import { useCallback, useState } from "react";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  Dimensions,
} from "react-native";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { useAppDispatch } from "../../store/hooks";
import { logout } from "../../store/slices/authSlice";

export default function AppLayout() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = useCallback(async () => {
    try {
      setIsLoggingOut(true);

      // Sign out from Google if signed in with Google
      const userInfo = await GoogleSignin.getCurrentUser();
      if (userInfo) {
        await GoogleSignin.signOut();
      }

      // Sign out from Supabase
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error("Supabase logout error:", error);
        setIsLoggingOut(false);
      } else {
        // Update Redux state
        dispatch(logout());

        // Navigate immediately with parameter to trigger slide-in animation
        router.replace("/(auth)/homepage?slideIn=fromRight");
      }
    } catch (error) {
      console.error("Error signing out:", error);
      setIsLoggingOut(false);
    }
  }, [dispatch, router]);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#0284c7",
        tabBarInactiveTintColor: "#64748b",
        headerStyle: {
          backgroundColor: "#0284c7",
        },
        headerTintColor: "#fff",
        headerLeft: () => (
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
            disabled={isLoggingOut}
          >
            <View style={styles.logoutContainer}>
              <Ionicons name="chevron-back" size={24} color="white" />
              <Text style={styles.logoutText}>
                {isLoggingOut ? "Logging out..." : "Logout"}
              </Text>
            </View>
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="home" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="unplug"
        options={{
          title: "Unplug",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="moon-o" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="library"
        options={{
          title: "Library",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="book" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="user" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  logoutButton: {
    marginRight: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  logoutContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoutText: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
});
