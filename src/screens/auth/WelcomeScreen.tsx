import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import { Ionicons } from "@expo/vector-icons";
import WelcomeImageCarousel from "../../components/WelcomeImageCarousel";
import {
  GoogleSignin,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { supabase } from "../../lib/supabase";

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

  useEffect(() => {
    GoogleSignin.configure({
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      webClientId:
        "1240468307-8us82kpehth6v5smaftb72ocu1s1u3t5.apps.googleusercontent.com",
      iosClientId:
        "1240468307-itnkl9coadreveebjibkq389o4c81419.apps.googleusercontent.com",
    });
  }, []);

  async function signInWithGoogle() {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      console.log("📱 Google Sign In Response:", userInfo);

      // Check different possible response structures
      let idToken = null;
      if (userInfo.data?.idToken) {
        idToken = userInfo.data.idToken;
      } else if ((userInfo as any).idToken) {
        idToken = (userInfo as any).idToken;
      }

      if (idToken) {
        console.log("🔑 ID Token found, signing in to Supabase...");
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: idToken,
        });

        if (error) {
          console.error("❌ Supabase auth error:", error);
          throw error;
        }

        console.log("✅ Successfully signed in with Google");
        // Redux will automatically handle navigation when auth state changes
      } else {
        console.error("❌ No ID token found in response:", userInfo);
        throw new Error("No ID token present in Google sign-in response!");
      }
    } catch (error: any) {
      console.error("Google Sign In Error:", error);
      if (error.code === statusCodes.SIGN_IN_CANCELLED) {
        // user cancelled the login flow
        Alert.alert("Cancelled", "Google sign in was cancelled");
      } else if (error.code === statusCodes.IN_PROGRESS) {
        // operation (e.g. sign in) is in progress already
        Alert.alert("In Progress", "Sign in is already in progress");
      } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        // play services not available or outdated
        Alert.alert("Error", "Play services not available or outdated");
      } else {
        // some other error happened
        Alert.alert("Error", error.message || "An unexpected error occurred");
      }
    }
  }

  async function signInWithApple() {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "apple",
      });
      if (error) {
        Alert.alert("Error", error.message);
      }
    } catch (error: any) {
      console.error("Apple Sign In Error:", error);
      Alert.alert("Error", error.message || "An unexpected error occurred");
    }
  }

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
          <TouchableOpacity
            style={styles.socialButton}
            onPress={signInWithApple}
          >
            <Ionicons name="logo-apple" size={24} color="white" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.socialButton}
            onPress={signInWithGoogle}
          >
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
