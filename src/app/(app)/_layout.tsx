import { Tabs } from "expo-router";
import { useEffect } from "react";
import { useRouter } from "expo-router";
import { supabase } from "../../lib/supabase";
import { FontAwesome } from "@expo/vector-icons";

export default function AppLayout() {
  const router = useRouter();

  // Check authentication status
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        // Redirect to login if not authenticated
        router.replace("/(auth)/login");
      }
    });

    // Subscribe to auth changes
    supabase.auth.onAuthStateChange((event, session) => {
      if (!session) {
        router.replace("/(auth)/login");
      }
    });
  }, []);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#0284c7",
        tabBarInactiveTintColor: "#64748b",
        headerStyle: {
          backgroundColor: "#0284c7",
        },
        headerTintColor: "#fff",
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

// Logout Button Component
import { TouchableOpacity, Text } from "react-native";

function LogoutButton() {
  const router = useRouter();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.replace("/(auth)/login");
  };

  return (
    <TouchableOpacity onPress={handleLogout} style={{ marginRight: 15 }}>
      <Text style={{ color: "white", fontSize: 16 }}>Logout</Text>
    </TouchableOpacity>
  );
}
