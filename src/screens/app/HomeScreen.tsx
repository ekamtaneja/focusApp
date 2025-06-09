import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { useAppSelector } from "../../store/hooks";
import { FontAwesome } from "@expo/vector-icons";

export default function HomeScreen() {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>
        Welcome{user?.email ? `, ${user.email.split("@")[0]}!` : "!"}
      </Text>

      <View style={styles.content}>
        <FontAwesome name="headphones" size={80} color="#0284c7" />
        <Text style={styles.appTitle}>FocusApp</Text>
        <Text style={styles.subtitle}>
          Create beautiful soundscapes for focus and relaxation
        </Text>
        <View style={styles.featuresList}>
          <Text style={styles.feature}>🎵 Mix multiple sounds</Text>
          <Text style={styles.feature}>🎛️ Real-time controls</Text>
          <Text style={styles.feature}>💾 Save your mixes</Text>
          <Text style={styles.feature}>🎧 Background playback</Text>
        </View>
        <Text style={styles.getStarted}>
          Go to Library to start creating your perfect sound mix
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 40,
    color: "#0284c7",
    textAlign: "center",
  },
  content: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 20,
  },
  appTitle: {
    fontSize: 32,
    fontWeight: "800",
    color: "#1e293b",
    marginTop: 16,
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    maxWidth: 280,
    lineHeight: 22,
  },
  featuresList: {
    marginTop: 20,
    gap: 12,
    alignItems: "flex-start",
  },
  feature: {
    fontSize: 16,
    color: "#374151",
    fontWeight: "500",
  },
  getStarted: {
    fontSize: 14,
    color: "#0284c7",
    textAlign: "center",
    fontWeight: "600",
    marginTop: 30,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
});
