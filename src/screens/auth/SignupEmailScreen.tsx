import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useState } from "react";
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import { Ionicons } from "@expo/vector-icons";

type SignupEmailScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  "EmailInput"
>;

const SignupEmailScreen = () => {
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const navigation = useNavigation<SignupEmailScreenNavigationProp>();

  // Email validation function
  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);

    // Clear error when user starts typing
    if (emailError) {
      setEmailError("");
    }

    // Show error for invalid email format (only after user has typed something)
    if (text.length > 0 && !isValidEmail(text)) {
      setEmailError("Please enter a valid email address");
    }
  };

  const handleNext = () => {
    if (email.trim() && isValidEmail(email)) {
      // Navigate to password screen with email
      navigation.navigate("Signup", { email: email.trim() });
    } else if (email.trim()) {
      setEmailError("Please enter a valid email address");
    }
  };

  const isEmailValid = email.trim() && isValidEmail(email);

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
          <Text style={styles.title}>Sign up</Text>
        </View>

        {/* Email Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={[styles.input, emailError ? styles.inputError : null]}
            placeholder="Email"
            placeholderTextColor="#666"
            value={email}
            onChangeText={handleEmailChange}
            autoCapitalize="none"
            keyboardType="email-address"
            autoFocus
          />
          {emailError ? (
            <Text style={styles.errorText}>{emailError}</Text>
          ) : null}
        </View>

        {/* Spacer */}
        <View style={styles.spacer} />

        {/* Next Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[
              styles.nextButton,
              { backgroundColor: isEmailValid ? "#FFFFFF" : "#333" },
            ]}
            onPress={handleNext}
            disabled={!isEmailValid}
          >
            <Text
              style={[
                styles.nextButtonText,
                { color: isEmailValid ? "#000000" : "#FFFFFF" },
              ]}
            >
              Next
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
  inputError: {
    borderColor: "#FF4757",
  },
  errorText: {
    color: "#FF4757",
    fontSize: 12,
    marginTop: 8,
    marginLeft: 4,
  },
  spacer: {
    flex: 1,
  },
  buttonContainer: {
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

export default SignupEmailScreen;
