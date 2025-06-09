import { Redirect } from "expo-router";
import { useAppSelector } from "../store/hooks";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const { isAuthenticated, isLoading, user } = useAppSelector(
    (state) => state.auth,
  );

  console.log("📍 Index page - Auth state:", {
    isAuthenticated,
    isLoading,
    userEmail: user?.email,
  });

  // Show loading spinner while checking authentication
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0284c7" />
      </View>
    );
  }

  // Redirect based on authentication status
  if (isAuthenticated) {
    return <Redirect href="/(app)/home" />;
  } else {
    return <Redirect href="/(auth)/homepage" />;
  }
}
