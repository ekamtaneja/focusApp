import { Stack } from "expo-router";

export default function SettingsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="profile"
        options={{
          headerTitle: "Profile",
          headerStyle: {
            backgroundColor: "#0284c7",
          },
          headerTintColor: "#fff",
          headerBackTitle: "Settings",
        }}
      />
    </Stack>
  );
}
