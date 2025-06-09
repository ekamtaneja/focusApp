import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import { useAppSelector } from "../store/hooks";
import AuthStack from "./AuthStack";
import AppTabs from "./AppTabs";

export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { isAuthenticated, isLoading } = useAppSelector((state) => state.auth);

  // Show loading screen or handle loading state if needed
  if (isLoading) {
    return null; // You could return a loading component here
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        gestureEnabled: false, // Disable gesture for root navigation
        cardStyleInterpolator: ({ current, layouts, closing }) => {
          // Custom animation: Auth slides in from left (like our logout animation)
          // App slides in from right (normal forward navigation)
          return {
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [
                      closing
                        ? layouts.screen.width // Slide out to right when closing
                        : -layouts.screen.width, // Slide in from left when opening auth
                      0,
                    ],
                  }),
                },
              ],
            },
          };
        },
      }}
    >
      {isAuthenticated ? (
        <Stack.Screen
          name="App"
          component={AppTabs}
          options={{
            // App slides in from right (normal navigation)
            cardStyleInterpolator: ({ current, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [layouts.screen.width, 0], // From right
                      }),
                    },
                  ],
                },
              };
            },
          }}
        />
      ) : (
        <Stack.Screen
          name="Auth"
          component={AuthStack}
          options={{
            // Auth slides in from left (logout animation)
            cardStyleInterpolator: ({ current, layouts }) => {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-layouts.screen.width, 0], // From left
                      }),
                    },
                  ],
                },
              };
            },
          }}
        />
      )}
    </Stack.Navigator>
  );
}
