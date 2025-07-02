import React from "react";
import { createStackNavigator } from "@react-navigation/stack";
import WelcomeScreen from "../screens/auth/WelcomeScreen";
import LoginPasswordScreen from "../screens/auth/LoginPasswordScreen";
import SignupPasswordScreen from "../screens/auth/SignupPasswordScreen";
import SignupEmailScreen from "../screens/auth/SignupEmailScreen";
import LoginEmailScreen from "../screens/auth/LoginEmailScreen";
import SignupNameScreen from "../screens/auth/SignupNameScreen";

export type AuthStackParamList = {
  Welcome: undefined;
  Login: { email: string };
  Signup: { email: string };
  EmailInput: undefined;
  EmailInputLogin: undefined;
  SignupName: { googleName?: string };
};

const Stack = createStackNavigator<AuthStackParamList>();

export default function AuthStack() {
  return (
    <Stack.Navigator
      initialRouteName="Welcome"
      screenOptions={{
        headerShown: false,
        gestureEnabled: true,
        gestureDirection: "horizontal",
        cardStyleInterpolator: ({ current, layouts }) => {
          return {
            cardStyle: {
              transform: [
                {
                  translateX: current.progress.interpolate({
                    inputRange: [0, 1],
                    outputRange: [layouts.screen.width, 0],
                  }),
                },
              ],
            },
          };
        },
      }}
    >
      <Stack.Screen
        name="Welcome"
        component={WelcomeScreen}
        options={{
          // Custom slide-in from left animation for welcome screen when coming from logout
          cardStyleInterpolator: ({ current, layouts, index, closing }) => {
            // If this is the first screen (index 0) and we're not closing, slide from left
            if (index === 0 && !closing) {
              return {
                cardStyle: {
                  transform: [
                    {
                      translateX: current.progress.interpolate({
                        inputRange: [0, 1],
                        outputRange: [-layouts.screen.width, 0],
                      }),
                    },
                  ],
                },
              };
            }
            // Default animation for other cases
            return {
              cardStyle: {
                transform: [
                  {
                    translateX: current.progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [layouts.screen.width, 0],
                    }),
                  },
                ],
              },
            };
          },
        }}
      />
      <Stack.Screen name="Login" component={LoginPasswordScreen} />
      <Stack.Screen name="EmailInput" component={SignupEmailScreen} />
      <Stack.Screen name="EmailInputLogin" component={LoginEmailScreen} />
      <Stack.Screen name="Signup" component={SignupPasswordScreen} />
      <Stack.Screen name="SignupName" component={SignupNameScreen} />
    </Stack.Navigator>
  );
}
