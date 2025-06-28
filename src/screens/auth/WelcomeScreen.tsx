import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
} from "react-native";
import React, { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import { Ionicons } from "@expo/vector-icons";
import WelcomeImageCarousel from "../../components/WelcomeImageCarousel";

type WelcomeScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  "Welcome"
>;

const { width } = Dimensions.get("window");

// Waveform Component
const Waveform = () => {
  const bars = Array.from({ length: 50 }, (_, i) => {
    const height = Math.random() * 40 + 10;
    return <View key={i} style={[styles.waveformBar, { height: height }]} />;
  });

  return <View style={styles.waveformContainer}>{bars}</View>;
};

// Page Indicator
const PageIndicator = ({ currentPage }: { currentPage: number }) => {
  return (
    <View style={styles.pageIndicator}>
      {[0, 1, 2, 3, 4].map((index) => (
        <View
          key={index}
          style={[styles.dot, currentPage === index && styles.activeDot]}
        />
      ))}
    </View>
  );
};

const WelcomeScreen = () => {
  const navigation = useNavigation<WelcomeScreenNavigationProp>();
  const [currentPage, setCurrentPage] = useState(0);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="black" />

      <View style={styles.content}>
        {/* Image Carousel */}
        <WelcomeImageCarousel onPageChange={setCurrentPage} />

        {/* Waveform */}
        <Waveform />

        {/* Main Text */}
        <Text style={styles.mainText}>Make your own</Text>

        {/* Page Indicator */}
        <PageIndicator currentPage={currentPage} />
      </View>

      <View style={styles.bottomSection}>
        {/* Sign up with Email Button */}
        <TouchableOpacity
          style={styles.emailButton}
          onPress={() => navigation.navigate("Signup")}
        >
          <Text style={styles.emailButtonText}>Sign up with Email</Text>
        </TouchableOpacity>

        {/* Social Login Buttons */}
        <View style={styles.socialButtonsContainer}>
          <TouchableOpacity style={styles.socialButton}>
            <Ionicons name="logo-apple" size={24} color="white" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.socialButton}>
            <Ionicons name="logo-google" size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Login Link */}
        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.loginText}>
            HAVE AN ACCOUNT? <Text style={styles.loginLink}>LOG IN</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  content: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  waveformContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: 60,
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  waveformBar: {
    width: 3,
    backgroundColor: "#666666",
    marginHorizontal: 1,
    borderRadius: 1.5,
  },
  mainText: {
    fontSize: 32,
    fontWeight: "600",
    color: "#ffffff",
    marginBottom: 40,
    textAlign: "center",
  },
  pageIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 60,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#333333",
    marginHorizontal: 6,
  },
  activeDot: {
    backgroundColor: "#ffffff",
  },
  bottomSection: {
    paddingHorizontal: 24,
    paddingBottom: 50,
  },
  emailButton: {
    backgroundColor: "#ffffff",
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 16,
  },
  emailButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#000000",
  },
  socialButtonsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  socialButton: {
    backgroundColor: "#1a1a1a",
    width: (width - 60) / 2,
    paddingVertical: 18,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
  },
  loginText: {
    fontSize: 12,
    color: "#888888",
    textAlign: "center",
    letterSpacing: 1,
  },
  loginLink: {
    color: "#ffffff",
    fontWeight: "600",
  },
});
