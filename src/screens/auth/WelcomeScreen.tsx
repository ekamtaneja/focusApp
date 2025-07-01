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
      </View>

      <View style={styles.middleSection}>
        {/* Page Indicator */}
        <PageIndicator currentPage={currentPage} />
      </View>

      <View style={styles.bottomSection}>
        {/* Sign up with Email Button */}
        <TouchableOpacity
          style={styles.emailButton}
          onPress={() => navigation.navigate("EmailInput")}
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
        <TouchableOpacity
          onPress={() => navigation.navigate("EmailInputLogin")}
        >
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
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 40,
  },
  middleSection: {
    alignItems: "center",
    paddingVertical: 30,
  },
  pageIndicator: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#444444",
    marginHorizontal: 8,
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
