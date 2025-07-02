import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
  Alert,
  Dimensions,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";

const { height: screenHeight } = Dimensions.get("window");

// Dynamic bottom padding based on screen size
const getBottomPadding = () => {
  const baseTabBarHeight = 60; // Floating tab bar height
  const baseClearance = 40; // Bottom position of tab bar
  const safetyMargin = 15; // Reduced extra space for comfort
  const dynamicAdjustment = screenHeight * 0.008; // Reduced to 0.8% of screen height for scaling

  return baseTabBarHeight + baseClearance + safetyMargin + dynamicAdjustment;
};

export default function UnplugScreen() {
  const openScreenTimeSettings = () => {
    if (Platform.OS === "ios") {
      Linking.openURL("App-Prefs:root=SCREEN_TIME").catch(() => {
        Alert.alert("Error", "Unable to open Screen Time settings.");
      });
    } else {
      Linking.openSettings().catch(() => {
        Alert.alert("Error", "Unable to open settings.");
      });
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContentContainer}
    >
      <View style={styles.header}>
        <FontAwesome name="moon-o" size={40} color="#fbbf24" />
        <Text style={styles.title}>Digital Wellbeing</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>App Limits</Text>
        <Text style={styles.description}>
          Set daily time limits for apps to maintain a healthy digital balance.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={openScreenTimeSettings}
        >
          <FontAwesome
            name="clock-o"
            size={24}
            color="#fff"
            style={styles.buttonIcon}
          />
          <Text style={styles.buttonText}>Set Up App Limits</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tips for Digital Wellness</Text>
        <View style={styles.tipCard}>
          <FontAwesome name="lightbulb-o" size={24} color="#fbbf24" />
          <Text style={styles.tipText}>
            Start with 30-minute limits for social media apps
          </Text>
        </View>
        <View style={styles.tipCard}>
          <FontAwesome name="bell-o" size={24} color="#fbbf24" />
          <Text style={styles.tipText}>
            Enable downtime during sleep hours (11 PM - 7 AM)
          </Text>
        </View>
        <View style={styles.tipCard}>
          <FontAwesome name="heart-o" size={24} color="#fbbf24" />
          <Text style={styles.tipText}>
            Take regular breaks every 45 minutes
          </Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>How to Use Screen Time</Text>
        <View style={styles.instructionCard}>
          <Text style={styles.stepNumber}>1</Text>
          <Text style={styles.instructionText}>
            Open Settings {">"} Screen Time
          </Text>
        </View>
        <View style={styles.instructionCard}>
          <Text style={styles.stepNumber}>2</Text>
          <Text style={styles.instructionText}>
            Tap "App Limits" to set daily time limits
          </Text>
        </View>
        <View style={styles.instructionCard}>
          <Text style={styles.stepNumber}>3</Text>
          <Text style={styles.instructionText}>
            Choose apps and set your desired time limit
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  scrollContentContainer: {
    paddingBottom: getBottomPadding(), // Dynamic bottom padding based on screen size
  },
  header: {
    padding: 20,
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#ffffff",
    marginTop: 10,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#333333",
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 10,
  },
  description: {
    fontSize: 16,
    color: "#888888",
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#fbbf24",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    padding: 15,
    borderRadius: 12,
    marginVertical: 10,
  },
  buttonIcon: {
    marginRight: 10,
    color: "#000000",
  },
  buttonText: {
    color: "#000000",
    fontSize: 18,
    fontWeight: "600",
  },
  tipCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  tipText: {
    fontSize: 16,
    color: "#ffffff",
    marginLeft: 15,
    flex: 1,
  },
  instructionCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1a1a1a",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  stepNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#fbbf24",
    width: 30,
  },
  instructionText: {
    fontSize: 16,
    color: "#ffffff",
    flex: 1,
  },
});
