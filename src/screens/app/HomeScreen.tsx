import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Dimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { BottomTabNavigationProp } from "@react-navigation/bottom-tabs";
import { AppTabsParamList } from "../../navigation/AppTabs";
import { useAppSelector } from "../../store/hooks";
import { Ionicons } from "@expo/vector-icons";

const { width: screenWidth, height: screenHeight } = Dimensions.get("window");

// Dynamic bottom padding based on screen size
const getBottomPadding = () => {
  const baseTabBarHeight = 60; // Floating tab bar height
  const baseClearance = 40; // Bottom position of tab bar
  const safetyMargin = 15; // Reduced extra space for comfort
  const dynamicAdjustment = screenHeight * 0.008; // Reduced to 0.8% of screen height for scaling

  return baseTabBarHeight + baseClearance + safetyMargin + dynamicAdjustment;
};

// Dynamic vinyl size based on screen width
const getVinylSize = () => {
  const availableWidth = (screenWidth - 32) / 2; // Reduced side margins for more width
  const vinylSize = availableWidth * 0.95; // 95% of available column width - almost full width
  const minSize = 160; // Larger minimum size
  const maxSize = 220; // Larger maximum size

  return Math.min(Math.max(vinylSize, minSize), maxSize);
};

type HomeScreenNavigationProp = BottomTabNavigationProp<
  AppTabsParamList,
  "Home"
>;

// Import vinyl images
const metallicBlueLargeVinyl = require("../../assets/pngImages/metallicBlueLargeVinyl.png");
const metallicBlueVinyl = require("../../assets/pngImages/metallicBlueVinyl.png");
const metallicGoldVinyl = require("../../assets/pngImages/metallicGoldVinyl.png");
const greenVinyl = require("../../assets/pngImages/greenVinyl.png");
const purpleVinyl = require("../../assets/pngImages/purpleVinyl.png");
const pinkVinyl = require("../../assets/pngImages/pinkVinyl.png");
const cyanVinyl = require("../../assets/pngImages/cyanVinyl.png");
const orangeVinyl = require("../../assets/pngImages/orangeVinyl.png");
const indigoVinyl = require("../../assets/pngImages/indigoVinyl.png");

interface HomeScreenProps {
  onProfilePress?: () => void;
}

export default function HomeScreen({ onProfilePress }: HomeScreenProps) {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { user } = useAppSelector((state) => state.auth);
  const [searchText, setSearchText] = useState("");

  // Get user's first initial for profile button
  const userInitial = user?.user_metadata?.full_name
    ? user.user_metadata.full_name.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "U";

  const madeForYouItems = [
    { id: 1, title: "Spacial orbit", artist: "NASA", image: metallicBlueVinyl },
    { id: 2, title: "Ocean Waves", artist: "Nature", image: metallicGoldVinyl },
    { id: 3, title: "Forest Rain", artist: "Ambient", image: greenVinyl },
  ];

  const categories = [
    { id: 1, name: "Relax", sounds: 32, image: greenVinyl },
    { id: 2, name: "Sleep", sounds: 3, image: indigoVinyl },
    { id: 3, name: "Focus", sounds: 7, image: pinkVinyl },
    { id: 4, name: "Low-end meditation", sounds: 32, image: cyanVinyl },
    { id: 5, name: "ASMR", sounds: 4, image: orangeVinyl },
    { id: 6, name: "Imagine", sounds: 4, image: purpleVinyl },
  ];

  const renderMadeForYouItem = (item: any) => (
    <TouchableOpacity key={item.id} style={styles.madeForYouItem}>
      <Image source={item.image} style={styles.madeForYouImage} />
      <View style={styles.playButton}>
        <Ionicons name="play" size={16} color="white" />
      </View>
      <Text style={styles.madeForYouTitle}>{item.title}</Text>
    </TouchableOpacity>
  );

  const renderCategoryItem = (item: any, index: number) => (
    <View key={item.id} style={styles.categoryWrapper}>
      <TouchableOpacity>
        <Image source={item.image} style={styles.categoryVinyl} />
      </TouchableOpacity>
      <View style={styles.categoryTextContainer}>
        <Text style={styles.categoryName}>{item.name}</Text>
        <Text style={styles.categorySounds}>{item.sounds} sounds</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.profileButton} onPress={onProfilePress}>
          <Text style={styles.profileInitial}>{userInitial}</Text>
        </TouchableOpacity>

        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={20}
            color="#666"
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#666"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContentContainer}
      >
        {/* Main Featured Section */}
        <View style={styles.featuredSection}>
          <View style={styles.albumInfo}>
            <View style={styles.albumTitleContainer}>
              <View style={styles.albumDot} />
              <Text style={styles.albumTitle}>Relax</Text>
            </View>
            <Text style={styles.albumSubtitle}>Album</Text>
          </View>

          <View style={styles.vinylContainer}>
            <Image source={metallicBlueLargeVinyl} style={styles.mainVinyl} />
            <TouchableOpacity style={styles.mainPlayButton}>
              <Ionicons name="play" size={24} color="white" />
            </TouchableOpacity>
          </View>

          <Text style={styles.trackTitle}>Spacial orbit</Text>
          <Text style={styles.trackArtist}>NASA</Text>

          {/* Page indicators */}
          <View style={styles.pageIndicators}>
            <View style={[styles.indicator, styles.activeIndicator]} />
            <View style={styles.indicator} />
            <View style={styles.indicator} />
          </View>
        </View>

        {/* Made for you section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Made for you</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.madeForYouScroll}
            contentContainerStyle={styles.madeForYouContent}
          >
            {madeForYouItems.map(renderMadeForYouItem)}
          </ScrollView>
        </View>

        {/* All categories section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>All categories</Text>
          <View style={styles.categoriesGrid}>
            {categories.map((item, index) => renderCategoryItem(item, index))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12, // Matched with content padding
    paddingVertical: 10,
    gap: 16,
  },
  profileButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fbbf24",
    alignItems: "center",
    justifyContent: "center",
  },
  profileInitial: {
    color: "#000",
    fontSize: 18,
    fontWeight: "600",
  },
  searchContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 40,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: "white",
    fontSize: 16,
  },
  content: {
    flex: 1,
    paddingHorizontal: 12, // Reduced padding to bring vinyls closer to screen edges
  },
  scrollContentContainer: {
    paddingBottom: getBottomPadding(), // Dynamic bottom padding based on screen size
  },
  featuredSection: {
    alignItems: "center",
    paddingVertical: 30,
  },
  albumInfo: {
    alignItems: "center",
    marginBottom: 20,
  },
  albumTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  albumDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#22c55e",
  },
  albumTitle: {
    color: "white",
    fontSize: 16,
    fontWeight: "500",
  },
  albumSubtitle: {
    color: "#888",
    fontSize: 14,
    marginTop: 4,
  },
  vinylContainer: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 20,
  },
  mainVinyl: {
    width: 280,
    height: 280,
    borderRadius: 140,
  },
  mainPlayButton: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "rgba(255, 255, 255, 0.9)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  trackTitle: {
    color: "white",
    fontSize: 24,
    fontWeight: "600",
    marginBottom: 4,
  },
  trackArtist: {
    color: "#888",
    fontSize: 16,
  },
  pageIndicators: {
    flexDirection: "row",
    gap: 8,
    marginTop: 20,
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#333",
  },
  activeIndicator: {
    backgroundColor: "white",
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    color: "white",
    fontSize: 20,
    fontWeight: "600",
    marginBottom: 16,
  },
  madeForYouScroll: {
    marginLeft: -12, // Matched with new content padding
  },
  madeForYouContent: {
    paddingLeft: 12,
    paddingRight: 12,
  },
  madeForYouItem: {
    alignItems: "center",
    marginRight: 20,
    width: 120,
  },
  madeForYouImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 8,
  },
  playButton: {
    position: "absolute",
    top: 30,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0, 0, 0, 0.7)",
    alignItems: "center",
    justifyContent: "center",
  },
  madeForYouTitle: {
    color: "white",
    fontSize: 14,
    fontWeight: "500",
    textAlign: "center",
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 8, // Smaller gap between columns
  },
  categoryWrapper: {
    width: (screenWidth - 32) / 2, // Wider columns with smaller side margins
    marginBottom: 24,
  },
  categoryVinyl: {
    width: getVinylSize(), // Dynamic size based on screen width
    height: getVinylSize(), // Dynamic size based on screen width
    borderRadius: 16, // Match the rounded corners of the PNG
    alignSelf: "center", // Center the image within its container
  },
  categoryTextContainer: {
    alignItems: "flex-start", // Left align the text container
    marginTop: 12,
    paddingHorizontal: 8,
    width: "100%",
  },
  categoryName: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    textAlign: "left", // Left align text
  },
  categorySounds: {
    color: "rgba(255, 255, 255, 0.7)",
    fontSize: 14,
    textAlign: "left", // Left align text
  },
});
