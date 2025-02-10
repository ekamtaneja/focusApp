import { Tabs } from "expo-router";
import { useEffect, useCallback } from "react";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import { TouchableOpacity, Text, StyleSheet, View } from "react-native";
import { GoogleSignin } from "@react-native-google-signin/google-signin";

export default function AppLayout() {
  const router = useRouter();

  // Move handleLogout outside useEffect and memoize it
  const handleLogout = useCallback(async () => {
    try {
      // Sign out from Google if signed in with Google
      const userInfo = await GoogleSignin.getCurrentUser();
      if (userInfo) {
        await GoogleSignin.signOut();
      }
      
      // Sign out from Supabase
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out:", error);
    }
  }, []);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.replace("/(auth)/login");
      }
    });

    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        router.replace("/(auth)/login");
      }
    });

    // Cleanup subscription
    return () => {
      subscription.unsubscribe();
    };
  }, [router]);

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
          >
            <View style={styles.logoutContainer}>
              <Ionicons name="chevron-back" size={24} color="white" />
              <Text style={styles.logoutText}>Logout</Text>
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
});
