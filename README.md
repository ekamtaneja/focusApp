# focusApp (WIP)

A React Native app for building custom ambient soundscapes to help you focus. Mix and layer sounds from a curated library, save your favourite combinations, and let the vinyl-inspired UI make the experience feel tangible.

## Features

- **Audio Mixer** – Layer multiple ambient tracks simultaneously, each with individual volume control
- **Sound Library** – Browse sounds by category (Nature, Ambient, White Noise, and more)
- **Vinyl Record UI** – Each active track is represented as a spinning vinyl record
- **Mix Management** – Create, save, and reload custom mixes
- **User Authentication** – Email/password and Google Sign-In
- **Multi-Platform** – Runs on iOS, Android, and Web via Expo

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React Native 0.76 + Expo 52 |
| UI & Animation | React Native Reanimated, Gesture Handler, React Native SVG |
| Navigation | React Navigation 7 (Stack, Bottom Tabs, Pager View) |
| State | Redux Toolkit |
| Backend / Auth | Supabase |
| Audio | Expo AV, React Native Track Player, custom AudioManager |
| Language | TypeScript |

## Project Structure

```
focusApp/
├── src/
│   ├── components/        # Reusable UI components (MixerModal, PlayAudioButton, …)
│   ├── screens/
│   │   ├── app/           # Authenticated screens (Home, Library, Profile, Unplug)
│   │   └── auth/          # Auth flow (Welcome, Login, Signup)
│   ├── navigation/        # RootNavigator, AuthStack, AppTabs
│   ├── store/             # Redux store, slices, typed hooks
│   ├── services/          # AudioManager service
│   └── lib/               # Supabase client
├── assets/                # App icons and splash screen
└── app.json               # Expo configuration
```

## Getting Started

### Prerequisites

- Node.js 18+
- Expo CLI: `npm install -g expo-cli`
- iOS: Xcode + CocoaPods
- Android: Android Studio / Android SDK

### Installation

```bash
git clone https://github.com/ekamtaneja/focusapp.git
cd focusapp
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

You'll also need Google OAuth credentials configured in `app.json` if you want Google Sign-In.

### Running the App

```bash
# Start the Expo dev server
npm start

# Run on iOS simulator
npm run ios

# Run on Android emulator / device
npm run android

# Run in the browser
npm run web
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start the Expo development server |
| `npm run ios` | Build and run on iOS |
| `npm run android` | Build and run on Android |
| `npm run web` | Run the web version |
