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
  onPageChange,
  onMixerPress,
}: {
  currentPage: number;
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

  return (
    <View style={styles.floatingTabContainer}>
      <View style={styles.floatingTabBar}>
        {/* Left button - Home */}
        <TouchableOpacity
          onPress={() => onPageChange(0)}
          style={styles.floatingTabButton}
        >
          <View
            style={[
              styles.tabIconContainer,
              currentPage === 0 && styles.activeTabContainer,
            ]}
          >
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
          <View
            style={[
              styles.tabIconContainer,
              currentPage === 1 && styles.activeTabContainer,
            ]}
          >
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

  const handlePageSelected = (event: any) => {
    setCurrentPage(event.nativeEvent.position);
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
  },
  floatingTabButton: {
    marginHorizontal: 15,
  },
  tabIconContainer: {
    padding: 12,
    borderRadius: 20,
  },
  activeTabContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  tabImage: {
    width: 24,
    height: 24,
  },
});
