import { View, Text, StyleSheet } from "react-native";
import React from "react";

export default function Unplug() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Focus Timer</Text>
      <Text style={styles.subtitle}>Coming soon...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#0284c7",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
  },
});
