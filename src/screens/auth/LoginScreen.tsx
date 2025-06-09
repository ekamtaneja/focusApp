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
import { useNavigation } from "@react-navigation/native";
import { StackNavigationProp } from "@react-navigation/stack";
import { AuthStackParamList } from "../../navigation/AuthStack";
import {
  GoogleSignin,
  GoogleSigninButton,
  statusCodes,
} from "@react-native-google-signin/google-signin";
import { Ionicons } from "@expo/vector-icons";
import { EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY } from "@env";

type LoginScreenNavigationProp = StackNavigationProp<
  AuthStackParamList,
  "Login"
>;

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<LoginScreenNavigationProp>();

  async function signInWithEmail() {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);
      }
      // Redux will automatically handle routing when auth state changes
    } catch (error) {
      console.error("Sign in error:", error);
      Alert.alert("Error", "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  }

  async function testNetworkConnectivity() {
    console.log("🌐 Testing network connectivity...");
    try {
      // Test basic internet
      const basicTest = await fetch("https://httpbin.org/ip");
      console.log("✅ Basic internet works:", basicTest.status);

      // Test Supabase Auth endpoint specifically
      console.log("🔍 Testing Supabase Auth endpoint...");
      const authTest = await fetch(
        EXPO_PUBLIC_SUPABASE_URL + "/auth/v1/settings",
        {
          headers: {
            apikey: EXPO_PUBLIC_SUPABASE_ANON_KEY,
            Authorization: `Bearer ${EXPO_PUBLIC_SUPABASE_ANON_KEY}`,
          },
        },
      );
      console.log("✅ Supabase Auth endpoint:", authTest.status);

      // Test Supabase REST API endpoint
      const restTest = await fetch(EXPO_PUBLIC_SUPABASE_URL + "/rest/v1/", {
        headers: {
          apikey: EXPO_PUBLIC_SUPABASE_ANON_KEY,
          Authorization: `Bearer ${EXPO_PUBLIC_SUPABASE_ANON_KEY}`,
        },
      });
      console.log("✅ Supabase REST endpoint:", restTest.status);
    } catch (error) {
      console.error("❌ Network test failed:", error);
    }
  }

  async function testSupabaseConnection() {
    console.log("🧪 Testing Supabase connection...");
    try {
      const { data, error } = await supabase.from("test").select("*").limit(1);
      console.log("✅ Supabase connection test:", { data, error });
    } catch (error) {
      console.error("❌ Supabase connection failed:", error);
    }
  }

  useEffect(() => {
    testNetworkConnectivity();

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

        console.log("✅ Successfully signed in to Supabase");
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
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "apple",
    });
    if (error) Alert.alert("Error", error.message);
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <View style={styles.backContainer}>
          <Ionicons name="chevron-back" size={24} color="#0284c7" />
          <Text style={styles.backText}>Back</Text>
        </View>
      </TouchableOpacity>
        <View style={styles.formContainer}>
          <Text style={styles.title}>Welcome Back</Text>

          {/* Debug Network Button */}
          <TouchableOpacity
            style={[styles.button, { backgroundColor: "#10B981" }]}
            onPress={() => {
              testNetworkConnectivity();
              testSupabaseConnection();
            }}
          >
            <Text style={styles.buttonText}>🔍 Test Network Connection</Text>
          </TouchableOpacity>

          <TextInput
            style={styles.input}
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <TextInput
            style={styles.input}
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={signInWithEmail}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading ? "Signing in..." : "Sign In"}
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
              onPress={signInWithGoogle}
            />
          </View>

          <TouchableOpacity style={styles.button} onPress={signInWithApple}>
            <Text style={styles.buttonText}>Sign in with Apple</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
            <Text style={styles.link}>Don't have an account? Sign up</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#0284c7",
    textAlign: "center",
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
  buttonDisabled: {
    backgroundColor: "#93c5fd",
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
    flexDirection: "row",
    alignItems: "center",
  },
  backText: {
    color: "#0284c7",
    fontSize: 17,
    marginLeft: 4,
  },
});

export default LoginScreen;
