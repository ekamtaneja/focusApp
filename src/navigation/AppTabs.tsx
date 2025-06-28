import React, { useCallback, useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ActivityIndicator,
} from "react-native";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";

import HomeScreen from "../screens/app/HomeScreen";
import UnplugScreen from "../screens/app/UnplugScreen";
import LibraryScreen from "../screens/app/LibraryScreen";
import ProfileScreen from "../screens/app/ProfileScreen";
import { supabase } from "../lib/supabase";
import { useAppDispatch } from "../store/hooks";
import { logout } from "../store/slices/authSlice";

export type AppTabsParamList = {
  Home: undefined;
  Unplug: undefined;
  Library: undefined;
  Profile: undefined;
};

// This type allows navigation to auth stack
type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

const Tab = createBottomTabNavigator<AppTabsParamList>();

export default function AppTabs() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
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

        // Navigate to auth stack with custom slide animation
        navigation.reset({
          index: 0,
          routes: [{ name: "Auth" }],
        });
      }
    } catch (error) {
      console.error("Error signing out:", error);
      setIsLoggingOut(false);
    }
  }, [dispatch, navigation]);

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: "#0284c7",
        tabBarInactiveTintColor: "#64748b",
        headerStyle: {
          backgroundColor: "#fff",
        },
        headerTintColor: "#0284c7",
        headerLeft: () => (
          <TouchableOpacity
            onPress={handleLogout}
            style={styles.logoutButton}
            disabled={isLoggingOut}
          >
            <View style={styles.logoutContainer}>
              <Ionicons name="chevron-back" size={24} color="#0284c7" />
              {isLoggingOut && (
                <ActivityIndicator size="small" color="#0284c7" />
              )}
            </View>
          </TouchableOpacity>
        ),
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerTitle: "",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="home" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Unplug"
        component={UnplugScreen}
        options={{
          headerTitle: "",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="moon-o" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Library"
        component={LibraryScreen}
        options={{
          headerTitle: "",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="book" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerTitle: "",
          tabBarIcon: ({ color, size }) => (
            <FontAwesome name="user" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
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
});

