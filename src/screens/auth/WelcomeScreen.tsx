import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  StatusBar,
  Dimensions,
  Alert,
  ActivityIndicator,
} from "react-native";
import React, { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import { Ionicons } from "@expo/vector-icons";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import WelcomeImageCarousel from "../../components/WelcomeImageCarousel";
import { supabase } from "../../lib/supabase";
import { useAppDispatch } from "../../store/hooks";
import { setCompletingSignup } from "../../store/slices/authSlice";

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
  const dispatch = useAppDispatch();
  const [currentPage, setCurrentPage] = useState(0);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isAppleLoading, setIsAppleLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsGoogleLoading(true);
    try {
      console.log("🔄 Starting Google Sign-In...");

      // Check if device supports Google Play services
      await GoogleSignin.hasPlayServices();

      // Get user info from Google
      const userInfo = await GoogleSignin.signIn();
      console.log(
        "🔍 Google Sign-In response:",
        JSON.stringify(userInfo, null, 2),
      );

      // Extract user and token data flexibly
      let user: any = null;
      let idToken: string | null = null;

      // Handle different response structures
      if ((userInfo as any).user) {
        // Legacy API structure
        user = (userInfo as any).user;
        idToken = (userInfo as any).idToken;
      } else if ((userInfo as any).data?.user) {
        // New API structure
        user = (userInfo as any).data.user;
        idToken = (userInfo as any).data.idToken;
      } else if ((userInfo as any).email) {
        // User data is at the top level
        user = userInfo;
        idToken = (userInfo as any).idToken;
      }

      if (user && user.email && idToken) {
        console.log("✅ Google Sign-In successful:", user.email);

        // Sign in with Supabase using Google ID token
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: idToken,
        });

        if (error) {
          console.error("❌ Supabase Google login error:", error);
          console.error("❌ Error details:", error.message, error.status);
          Alert.alert("Error", error.message);
        } else {
          console.log("✅ Supabase Google login successful:", data.user);

          // Check if this is a new user or existing user
          const isNewUser =
            !data.user?.user_metadata?.full_name &&
            !data.user?.user_metadata?.display_name;

          console.log("🔍 User metadata check:", {
            hasFullName: !!data.user?.user_metadata?.full_name,
            hasDisplayName: !!data.user?.user_metadata?.display_name,
            isNewUser,
            metadata: data.user?.user_metadata,
          });

          if (isNewUser) {
            console.log("🆕 New Google user - redirecting to name screen");
            // Pre-fill the user's name from Google if available
            const googleName =
              user.name ||
              `${user.givenName || ""} ${user.familyName || ""}`.trim();

            // Set completing signup flag to keep user in auth flow
            dispatch(setCompletingSignup(true));

            // Navigate to name screen with pre-filled Google name
            navigation.navigate("SignupName", { googleName });
          } else {
            console.log("👤 Existing user with name:", data.user.user_metadata);
            // Existing user - Redux auth state listener will handle navigation automatically
          }
        }
      } else {
        console.error("❌ Missing user data or token:", {
          hasUser: !!user,
          hasEmail: !!user?.email,
          hasToken: !!idToken,
          response: userInfo,
        });
        Alert.alert(
          "Error",
          "Failed to get complete user information from Google",
        );
      }
    } catch (error: any) {
      console.error("❌ Google Sign-In error:", error);

      if (error.code === "SIGN_IN_CANCELLED") {
        console.log("🚫 User cancelled Google Sign-In");
        // Don't show error for user cancellation
      } else if (error.code === "IN_PROGRESS") {
        console.log("⏳ Google Sign-In already in progress");
      } else {
        Alert.alert(
          "Error",
          "Failed to sign in with Google. Please try again.",
        );
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setIsAppleLoading(true);
    try {
      // Apple Sign-In implementation would go here
      console.log("🍎 Apple Sign-In not implemented yet");
      Alert.alert("Coming Soon", "Apple Sign-In will be available soon!");
    } catch (error) {
      console.error("❌ Apple Sign-In error:", error);
      Alert.alert("Error", "Failed to sign in with Apple. Please try again.");
    } finally {
      setIsAppleLoading(false);
    }
  };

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
            style={[
              styles.socialButton,
              (isAppleLoading || isGoogleLoading) && styles.disabledButton,
            ]}
            onPress={handleAppleLogin}
            disabled={isAppleLoading || isGoogleLoading}
          >
            {isAppleLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="logo-apple" size={24} color="white" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.socialButton,
              (isGoogleLoading || isAppleLoading) && styles.disabledButton,
            ]}
            onPress={handleGoogleLogin}
            disabled={isGoogleLoading || isAppleLoading}
          >
            {isGoogleLoading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="logo-google" size={24} color="white" />
            )}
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
  disabledButton: {
    opacity: 0.6,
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
