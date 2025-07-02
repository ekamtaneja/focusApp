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
import { useNavigation, useRoute, RouteProp } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import { Ionicons } from "@expo/vector-icons";
import { useAppDispatch } from "../../store/hooks";
import { setCompletingSignup } from "../../store/slices/authSlice";

type SignupNameScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  "SignupName"
>;

type SignupNameScreenRouteProp = RouteProp<AuthStackParamList, "SignupName">;

const SignupNameScreen = () => {
  const route = useRoute<SignupNameScreenRouteProp>();
  const googleName = route.params?.googleName || "";

  const [name, setName] = useState(googleName);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<SignupNameScreenNavigationProp>();
  const dispatch = useAppDispatch();

  console.log("👤 SignupNameScreen loaded with googleName:", googleName);

  async function updateUserName() {
    if (!name.trim()) {
      Alert.alert("Error", "Please enter your name");
      return;
    }

    setLoading(true);
    try {
      console.log("💾 Attempting to save user name:", name.trim());

      // Try to update user metadata directly
      const { data, error } = await supabase.auth.updateUser({
        data: {
          full_name: name.trim(),
          display_name: name.trim(),
        },
      });

      if (error) {
        console.error("❌ Metadata update failed:", error);
        Alert.alert("Error", "Failed to save your name. Please try again.");
        // Don't clear the signup flag on error - let user try again
        return;
      } else {
        console.log("✅ Successfully updated user metadata:", data);
        console.log("🎉 User metadata:", data.user?.user_metadata);
      }

      // Clear the completing signup flag to allow navigation to main app
      dispatch(setCompletingSignup(false));
      console.log(
        "🔄 Name saved successfully - clearing signup flag to enable navigation",
      );
    } catch (error: any) {
      console.error("❌ Unexpected error:", error);
      Alert.alert("Error", "An unexpected error occurred");
      // On unexpected errors, clear the signup flag so user can still access the app
      dispatch(setCompletingSignup(false));
    } finally {
      setLoading(false);
    }
  }

  const isNameValid = name.trim().length > 0;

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
          <Text style={styles.title}>
            {googleName ? "Is this name correct?" : "What should we call you?"}
          </Text>
          {googleName && (
            <Text style={styles.subtitle}>
              We found this name from your Google account
            </Text>
          )}
        </View>

        {/* Name Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Name"
            placeholderTextColor="#666"
            value={name}
            onChangeText={setName}
            autoFocus
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
          />
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Next Button */}
        <View style={styles.bottomContainer}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              { backgroundColor: isNameValid && !loading ? "#FFFFFF" : "#333" },
            ]}
            onPress={updateUserName}
            disabled={!isNameValid || loading}
          >
            <Text
              style={[
                styles.nextButtonText,
                { color: isNameValid && !loading ? "#000000" : "#FFFFFF" },
              ]}
            >
              {loading ? "Saving..." : "Next"}
            </Text>
          </TouchableOpacity>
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
  subtitle: {
    fontSize: 16,
    color: "#999",
    marginTop: 8,
    lineHeight: 22,
  },
  inputContainer: {
    paddingHorizontal: 30,
    paddingTop: 40,
  },
  input: {
    backgroundColor: "#1a1a1a",
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 18,
    fontSize: 16,
    color: "white",
    borderWidth: 1,
    borderColor: "#333",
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
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: "500",
    color: "white",
  },
});

export default SignupNameScreen;
