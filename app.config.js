module.exports = {
  expo: {
    name: "focusApp",
    scheme: "focusApp",
    slug: "focusApp",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "light",
    newArchEnabled: true,
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.ekam.focusApp",
      config: {
        googleSignIn: {
          reservedClientId:
            "com.googleusercontent.apps.1240468307-itnkl9coadreveebjibkq389o4c81419",
        },
      },
      appleTeamId: "76XKNX23UG",
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      package: "com.anonymous.focusApp",
    },
    web: {
      favicon: "./assets/favicon.png",
    },
    plugins: [
      "expo-asset",
      [
        "@react-native-google-signin/google-signin",
        {
          iosUrlScheme:
            "com.googleusercontent.apps.1240468307-itnkl9coadreveebjibkq389o4c81419",
        },
      ],
    ],
  },
};
