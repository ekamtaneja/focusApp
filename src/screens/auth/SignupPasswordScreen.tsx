import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useNavigation, useRoute } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import { RouteProp } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch } from "../../store/hooks";
import { setCompletingSignup } from "../../store/slices/authSlice";

type SignupPasswordScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  "Signup"
>;

type SignupPasswordScreenRouteProp = RouteProp<AuthStackParamList, "Signup">;

const SignupPasswordScreen = () => {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<SignupPasswordScreenNavigationProp>();
  const route = useRoute<SignupPasswordScreenRouteProp>();
  const dispatch = useAppDispatch();

  const email = route.params?.email || "";

  async function signUpWithEmail() {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      // Set flag to prevent automatic navigation after account creation
      dispatch(setCompletingSignup(true));

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: "focusapp://", // Your app's deep link
        },
      });

      if (error) {
        Alert.alert("Error", error.message);
      } else if (data.user) {
        // Account created successfully
        console.log("✅ Account created successfully");
        console.log("👤 User ID:", data.user.id);
        console.log("📧 User email:", data.user.email);
        console.log("🔐 Session exists:", !!data.session);

        if (data.session) {
          console.log("✅ User has active session immediately");
        } else {
          console.log(
            "⚠️ No immediate session - this shouldn't happen with email confirmation disabled",
          );
        }

        // Navigate to name screen regardless - the auth state listener will handle the rest
        navigation.navigate("SignupName");
      }
    } catch (error) {
      console.error("Sign up error:", error);
      Alert.alert("Error", "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="chevron-back" size={28} color="white" />
          </TouchableOpacity>
        </View>

        {/* Title */}
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Set password</Text>
        </View>

        {/* Password Input */}
        <View style={styles.inputContainer}>
          <View style={styles.passwordInputWrapper}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#666"
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoFocus
            />
            <TouchableOpacity
              style={styles.eyeButton}
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? "eye" : "eye-off"}
                size={20}
                color="#666"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Next Button and Terms */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              {
                backgroundColor:
                  password.length >= 6 && !loading ? "#FFFFFF" : "#333",
              },
            ]}
            onPress={signUpWithEmail}
            disabled={loading || password.length < 6}
          >
            <Text
              style={[
                styles.nextButtonText,
                {
                  color:
                    password.length >= 6 && !loading ? "#000000" : "#FFFFFF",
                },
              ]}
            >
              {loading ? "Creating Account..." : "Next"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.termsText}>
            BY CONTINUING, YOU AGREE TO{"\n"}COSMIC WAVES'S TERMS OF USE
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  keyboardContainer: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "flex-start",
  },
  titleContainer: {
    paddingHorizontal: 30,
    paddingTop: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "500",
    color: "white",
  },
  inputContainer: {
    paddingHorizontal: 30,
    paddingTop: 40,
  },
  passwordInputWrapper: {
    position: "relative",
  },
  input: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
    paddingRight: 50,
    fontSize: 16,
    color: "white",
    borderWidth: 1,
    borderColor: "#333",
  },
  eyeButton: {
    position: "absolute",
    right: 15,
    top: 18,
    padding: 5,
  },
  spacer: {
    flex: 1,
  },
  bottomContainer: {
    paddingHorizontal: 30,
    paddingBottom: 30,
  },
  nextButton: {
    borderRadius: 25,
    paddingVertical: 18,
    alignItems: "center",
    marginBottom: 20,
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "white",
  },
  termsText: {
    fontSize: 12,
    color: "#888",
    textAlign: "center",
    lineHeight: 16,
  },
});

export default SignupPasswordScreen;
