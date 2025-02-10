import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
} from "react-native";
import React, { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { Link, useRouter, Stack } from "expo-router";
import {
  GoogleSignin,
  GoogleSigninButton,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { Ionicons } from "@expo/vector-icons";

const Signup = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  
  async function signUpWithEmail() {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }
    
    setLoading(true);
    try {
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
        Alert.alert(
          "Check your email",
          "We sent you a confirmation link. Please check your email to complete your registration.",
          [
            {
              text: "OK",
              onPress: () => router.push("/(auth)/login"),
            },
          ],
        );
      }
    } catch (error) {
      console.error("Sign up error:", error);
      Alert.alert("Error", "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    GoogleSignin.configure({
      scopes: ["https://www.googleapis.com/auth/drive.readonly"],
      webClientId:
        "1240468307-8us82kpehth6v5smaftb72ocu1s1u3t5.apps.googleusercontent.com",
      // androidClientId:
      //   "1240468307-jb55ru80k2r3k9r2p787lfrnhqi813e9.apps.googleusercontent.com",
      iosClientId:
        "1240468307-itnkl9coadreveebjibkq389o4c81419.apps.googleusercontent.com",
    });
  }, []);
  
  async function signUpWithGoogle() {
    try {
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();

      if (userInfo.data && userInfo.data.idToken) {
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: "google",
          token: userInfo.data.idToken,
        });

        if (error) throw error;

        if (data.user) {
          router.replace("/(app)/home");
        }
      } else {
        throw new Error("No userinfo.data/ID token present!");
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

  async function signUpWithApple() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "apple",
    });
    if (error) alert(error.message);
  }

  return (
    <>
      <Stack.Screen
        options={{
          headerShown: true,
          headerStyle: {
            backgroundColor: "#0284c7",
          },
          headerTintColor: "#fff",
          title: "Sign Up",
          headerLeft: () => (
            <TouchableOpacity 
              onPress={() => router.replace("/")} 
              style={styles.backButton}
            >
              <View style={styles.backContainer}>
                <Ionicons name="chevron-back" size={24} color="white" />
                <Text style={styles.backText}>Back</Text>
              </View>
            </TouchableOpacity>
          ),
        }}
      />
      <View style={styles.container}>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Create Account</Text>

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.button}
            onPress={signUpWithEmail}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Creating Account..." : "Sign Up"}
            </Text>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <View style={styles.googleButtonContainer}>
            <GoogleSigninButton
              size={GoogleSigninButton.Size.Wide}
              color={GoogleSigninButton.Color.Dark}
              onPress={signUpWithGoogle}
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={signUpWithApple}>
            <Text style={styles.buttonText}>Sign up with Apple</Text>
          </TouchableOpacity>

          <Link href="/auth/login" style={styles.link}>
            Already have an account? Sign in
          </Link>
        </View>
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  formContainer: {
    flex: 1,
    justifyContent: "center",
    gap: 15,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 20,
    color: "#0284c7",
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 10,
    backgroundColor: "#f9f9f9",
  },
  button: {
    backgroundColor: "#0284c7",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  link: {
    color: "#0284c7",
    textAlign: "center",
    marginTop: 10,
  },
  divider: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#ddd",
  },
  dividerText: {
    marginHorizontal: 10,
    color: "#64748b",
  },
  googleButtonContainer: {
    alignItems: "center",
    marginVertical: 10,
  },
  backButton: {
    marginLeft: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  backContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    color: 'white',
    fontSize: 17,
    marginLeft: -4,
  },
});

export default Signup;
