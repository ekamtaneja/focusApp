import { View, Text, StyleSheet } from "react-native";
import React, { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Home() {
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Get current user
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserEmail(session.user.email ?? null);
      }
    });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.welcomeText}>
        Welcome{userEmail ? `, ${userEmail}!` : "!"}
      </Text>
      <Text style={styles.subtitle}>
        You've successfully logged in to FocusApp
      </Text>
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
  },
});
