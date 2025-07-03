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
  Home: undefined;
  Library: undefined;
  Profile: undefined;
};

// This type allows navigation to auth stack
type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

const Stack = createStackNavigator<{ Profile: undefined }>();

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
function PageNavigator() {
  const [currentPage, setCurrentPage] = useState(0);
  const [showMixer, setShowMixer] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const pagerRef = useRef<PagerView>(null);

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
          <HomeScreen />
        </View>

        {/* Page 1: Library Screen */}
        <View key="library" style={{ flex: 1 }}>
          <LibraryScreen />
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

      {/* Profile Modal */}
      {showProfile && (
        <View style={styles.modalOverlay}>
          <TouchableOpacity
            style={styles.modalOverlay}
            onPress={() => setShowProfile(false)}
            activeOpacity={1}
          >
            <TouchableOpacity
              style={styles.modalContainer}
              activeOpacity={1}
              onPress={(e) => e.stopPropagation()}
            >
              <ProfileScreen />
            </TouchableOpacity>
          </TouchableOpacity>
        </View>
      )}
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

  return <PageNavigator />;
}

// Styles for modal
const styles = StyleSheet.create({
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: screenWidth * 0.9,
    height: screenHeight * 0.8,
    backgroundColor: "#000000",
    borderRadius: 20,
    overflow: "hidden",
  },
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
