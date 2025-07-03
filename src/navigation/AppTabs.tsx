import React, { useCallback, useState, useRef } from "react";
import {
  createStackNavigator,
  CardStyleInterpolators,
  StackNavigationProp,
} from "@react-navigation/stack";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  View,
  ActivityIndicator,
  Image,
  Dimensions,
  Animated,
} from "react-native";
import PagerView from "react-native-pager-view";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import {
  useNavigation,
  useFocusEffect,
  useNavigationState,
  NavigationProp,
} from "@react-navigation/native";

import HomeScreen from "../screens/app/HomeScreen";
import UnplugScreen from "../screens/app/UnplugScreen";
import LibraryScreen from "../screens/app/LibraryScreen";
import ProfileScreen from "../screens/app/ProfileScreen";
import MixerModal from "../components/MixerModal";
import { supabase } from "../lib/supabase";
import { useAppDispatch } from "../store/hooks";
import { logout } from "../store/slices/authSlice";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

export type AppTabsParamList = {
  MainApp: undefined;
  Profile: undefined;
};

// This type allows navigation to auth stack
type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

const Stack = createStackNavigator<AppTabsParamList>();

// Import tab icons
const folderIconWhite = require("../assets/pngImages/folderIconWhite.png");
const folderIconGrey = require("../assets/pngImages/folderIconGrey.png");
const libraryIconWhite = require("../assets/pngImages/libraryIconWhite.png");
const libraryIconGrey = require("../assets/pngImages/libraryIconGrey.png");
const secondIconGrey = require("../assets/pngImages/secondIconGrey.png");

// Custom floating tab bar component
function CustomTabBar({
  currentPage,
  scrollPosition,
  onPageChange,
  onMixerPress,
}: {
  currentPage: number;
  scrollPosition: Animated.Value;
  onPageChange: (page: number) => void;
  onMixerPress: () => void;
}) {
  const getTabIcon = (pageIndex: number, focused: boolean) => {
    switch (pageIndex) {
      case 0: // Home page (left button)
        return (
          <Image
            source={focused ? libraryIconWhite : libraryIconGrey}
            style={styles.tabImage}
          />
        );
      case 1: // Library page (right button)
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

  // Calculate the position of the sliding indicator
  // Tab button width + margins = 48 (24px icon + 12px padding each side) + 30 (15px margin each side) = 78px
  // Distance between left and right tab centers = 78px (one button) + 78px (middle button) = 156px
  const indicatorTranslateX = scrollPosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 156], // Distance from left tab center to right tab center
    extrapolate: "clamp",
  });

  // Elastic scale animation - shrinks, stretches wide at midpoint, then returns to normal
  const indicatorScaleX = scrollPosition.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 0.8, 1.6, 0.8, 1], // Normal -> Smaller -> Wide -> Smaller -> Normal
    extrapolate: "clamp",
  });

  const indicatorScaleY = scrollPosition.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 0.9, 0.6, 0.9, 1], // Normal -> Slightly shorter -> Very short -> Slightly shorter -> Normal
    extrapolate: "clamp",
  });

  return (
    <View style={styles.floatingTabContainer}>
      <View style={styles.floatingTabBar}>
        {/* Animated sliding indicator */}
        <Animated.View
          style={[
            styles.slidingIndicator,
            {
              transform: [
                { translateX: indicatorTranslateX },
                { scaleX: indicatorScaleX },
                { scaleY: indicatorScaleY },
              ],
            },
          ]}
        />

        {/* Left button - Home */}
        <TouchableOpacity
          onPress={() => onPageChange(0)}
          style={styles.floatingTabButton}
        >
          <View style={styles.tabIconContainer}>
            {getTabIcon(0, currentPage === 0)}
          </View>
        </TouchableOpacity>

        {/* Middle button - Mixer Modal */}
        <TouchableOpacity
          onPress={onMixerPress}
          style={styles.floatingTabButton}
        >
          <View style={styles.tabIconContainer}>
            <Image
              source={secondIconGrey}
              style={[styles.tabImage, { tintColor: "#666666" }]}
            />
          </View>
        </TouchableOpacity>

        {/* Right button - Library */}
        <TouchableOpacity
          onPress={() => onPageChange(1)}
          style={styles.floatingTabButton}
        >
          <View style={styles.tabIconContainer}>
            {getTabIcon(1, currentPage === 1)}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// Main pager component with iPhone-style navigation
function MainAppScreen() {
  const [currentPage, setCurrentPage] = useState(0);
  const [showMixer, setShowMixer] = useState(false);
  const pagerRef = useRef<PagerView>(null);
  const navigation = useNavigation<StackNavigationProp<AppTabsParamList>>();
  const scrollPosition = useRef(new Animated.Value(0)).current;

  const handlePageSelected = (event: any) => {
    setCurrentPage(event.nativeEvent.position);
  };

  const handlePageScroll = (event: any) => {
    const { position, offset } = event.nativeEvent;
    // Update animated value with continuous scroll progress
    scrollPosition.setValue(position + offset);
  };

  const navigateToPage = (page: number) => {
    pagerRef.current?.setPage(page);
    setCurrentPage(page);
  };

  const handleMixerPress = () => {
    setShowMixer(true);
  };

  const handleProfilePress = () => {
    navigation.navigate("Profile");
  };

  return (
    <View style={{ flex: 1 }}>
      <PagerView
        ref={pagerRef}
        style={{ flex: 1 }}
        initialPage={0}
        onPageSelected={handlePageSelected}
        onPageScroll={handlePageScroll}
        scrollEnabled={true}
      >
        {/* Page 0: Home Screen */}
        <View key="home" style={{ flex: 1 }}>
          <HomeScreen onProfilePress={handleProfilePress} />
        </View>

        {/* Page 1: Library Screen */}
        <View key="library" style={{ flex: 1 }}>
          <LibraryScreen onProfilePress={handleProfilePress} />
        </View>
      </PagerView>

      {/* Floating Tab Bar */}
      <CustomTabBar
        currentPage={currentPage}
        scrollPosition={scrollPosition}
        onPageChange={navigateToPage}
        onMixerPress={handleMixerPress}
      />

      {/* Mixer Modal */}
      <MixerModal visible={showMixer} onClose={() => setShowMixer(false)} />
    </View>
  );
}

export default function AppTabs() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
      }}
    >
      <Stack.Screen name="MainApp" component={MainAppScreen} />
      <Stack.Screen name="Profile" component={ProfileScreen} />
    </Stack.Navigator>
  );
}

// Styles for floating tab bar
const styles = StyleSheet.create({
  floatingTabContainer: {
    position: "absolute",
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: "center",
    zIndex: 1000,
  },
  floatingTabBar: {
    flexDirection: "row",
    backgroundColor: "rgba(30, 30, 30, 0.95)",
    borderRadius: 25,
    paddingHorizontal: 20,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    position: "relative",
  },
  slidingIndicator: {
    position: "absolute",
    top: 12,
    left: 35, // Starting position: 20px padding + 15px margin from left button
    width: 48,
    height: 48,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 20,
    zIndex: 0,
  },
  floatingTabButton: {
    marginHorizontal: 15,
  },
  tabIconContainer: {
    padding: 12,
    borderRadius: 20,
    zIndex: 1,
  },
  activeTabContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  tabImage: {
    width: 24,
    height: 24,
  },
});
