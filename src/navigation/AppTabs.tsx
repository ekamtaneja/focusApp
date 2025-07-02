import React, { useCallback, useState } from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ActivityIndicator,
  Image,
  Dimensions,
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

const { width: screenWidth } = Dimensions.get("window");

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

// Import tab icons
const folderIconWhite = require("../assets/pngImages/folderIconWhite.png");
const folderIconGrey = require("../assets/pngImages/folderIconGrey.png");
const libraryIconWhite = require("../assets/pngImages/libraryIconWhite.png");
const libraryIconGrey = require("../assets/pngImages/libraryIconGrey.png");
const secondIconGrey = require("../assets/pngImages/secondIconGrey.png");

// Custom floating tab bar component
function CustomTabBar({ state, descriptors, navigation }: any) {
  const getTabIcon = (routeName: string, focused: boolean) => {
    switch (routeName) {
      case "Home": // This will be the main library page (left button)
        return (
          <Image
            source={focused ? libraryIconWhite : libraryIconGrey}
            style={styles.tabImage}
          />
        );
      case "Unplug": // Digital wellbeing page (middle button)
        return (
          <Image
            source={secondIconGrey}
            style={[
              styles.tabImage,
              { tintColor: focused ? "#ffffff" : "#666666" },
            ]}
          />
        );
      case "Library": // Old library page (right button)
        return (
          <Image
            source={focused ? folderIconWhite : folderIconGrey}
            style={styles.tabImage}
          />
        );
      default:
        return null;
    }
  };

  // Reorder tabs: Home (main library), Unplug (digital wellbeing), Library (old library)
  const tabOrder = ["Home", "Unplug", "Library"];
  const visibleRoutes = state.routes.filter((route: any) =>
    tabOrder.includes(route.name),
  );
  const orderedRoutes = tabOrder
    .map((name) => visibleRoutes.find((route: any) => route.name === name))
    .filter(Boolean);

  return (
    <View style={styles.floatingTabContainer}>
      <View style={styles.floatingTabBar}>
        {orderedRoutes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused =
            state.index ===
            state.routes.findIndex((r: any) => r.key === route.key);

          const onPress = () => {
            const event = navigation.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              onPress={onPress}
              style={styles.floatingTabButton}
            >
              <View
                style={[
                  styles.tabIconContainer,
                  isFocused && styles.activeTabContainer,
                ]}
              >
                {getTabIcon(route.name, isFocused)}
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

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
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
      initialRouteName="Home"
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Unplug" component={UnplugScreen} />
      <Tab.Screen name="Library" component={LibraryScreen} />
      {/* Keep Profile screen in navigator but hidden from tabs - accessible via profile button */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarButton: () => null }}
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
  floatingTabContainer: {
    position: "absolute",
    bottom: 40,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 1000,
  },
  floatingTabBar: {
    flexDirection: "row",
    backgroundColor: "rgba(26, 26, 26, 0.9)",
    borderRadius: 30,
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 40,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  floatingTabButton: {
    alignItems: "center",
    justifyContent: "center",
  },
  tabIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  activeTabContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },
  tabImage: {
    width: 24,
    height: 24,
    resizeMode: "contain",
  },
});
