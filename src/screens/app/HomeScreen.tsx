import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { useAppSelector } from "../../store/hooks";

export default function HomeScreen() {
  const { user } = useAppSelector((state) => state.auth);

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>
        Welcome{user?.email ? `, ${user.email}!` : "!"}
      </Text>
      <Text style={styles.subtitle}>
        You've successfully logged in to FocusApp
      </Text>

      {user && (
        <View style={styles.userInfo}>
          <Text style={styles.userDetail}>User ID: {user.id}</Text>
          <Text style={styles.userDetail}>Email: {user.email}</Text>
          <Text style={styles.userDetail}>
            Signed up: {new Date(user.created_at).toLocaleDateString()}
          </Text>
        </View>
      )}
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
  welcomeText: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#0284c7",
  },
  subtitle: {
    fontSize: 16,
    color: "#64748b",
    textAlign: "center",
    marginBottom: 30,
  },
  userInfo: {
    backgroundColor: "#f8fafc",
    padding: 20,
    borderRadius: 8,
    marginBottom: 30,
    width: "100%",
  },
  userDetail: {
    fontSize: 14,
    color: "#475569",
    marginBottom: 5,
  },
});
