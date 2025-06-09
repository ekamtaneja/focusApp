import { Stack } from "expo-router";

export default function AuthLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="homepage"
        options={{
          animation: "none",
          headerShown: false,
          animationTypeForReplace: "push",
          gestureEnabled: false,
        }}
      />
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
    </Stack>
  );
}
