import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  Switch,
  ScrollView,
  TouchableOpacity,
  Modal,
  Alert,
  AppState,
  Platform,
} from "react-native";
import { FontAwesome } from "@expo/vector-icons";
import { supabase } from "../../lib/supabase";
import * as Notifications from 'expo-notifications';

// Configure notifications
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Common apps that users might want to block
const COMMON_APPS = [
  { id: 1, name: "Instagram", packageName: "com.instagram.android", bundleId: "com.instagram.ios", icon: "instagram" },
  { id: 2, name: "Facebook", packageName: "com.facebook.katana", bundleId: "com.facebook.Facebook", icon: "facebook" },
  { id: 3, name: "Twitter", packageName: "com.twitter.android", bundleId: "com.twitter.ios", icon: "twitter" },
  { id: 4, name: "TikTok", packageName: "com.zhiliaoapp.musically", bundleId: "com.zhiliaoapp.musically", icon: "music" },
  { id: 5, name: "YouTube", packageName: "com.google.android.youtube", bundleId: "com.google.ios.youtube", icon: "youtube-play" },
];

export default function Unplug() {
  const [isFocusModeActive, setIsFocusModeActive] = useState(false);
  const [blockedApps, setBlockedApps] = useState<number[]>([]);
  const [showAppSelector, setShowAppSelector] = useState(false);
  const [focusStartTime, setFocusStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showBlockedAppWarning, setShowBlockedAppWarning] = useState(false);
  const [attemptedApp, setAttemptedApp] = useState<string | null>(null);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isFocusModeActive && focusStartTime) {
      interval = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor(
          (now.getTime() - focusStartTime.getTime()) / 1000
        );
        setElapsedTime(elapsed);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isFocusModeActive, focusStartTime]);

  // Request notification permissions
  useEffect(() => {
    registerForPushNotificationsAsync();
  }, []);

  // Monitor app state changes
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => {
      subscription.remove();
    };
  }, [isFocusModeActive, blockedApps]);

  async function registerForPushNotificationsAsync() {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      Alert.alert('Failed to get push token for push notification!');
      return;
    }
  }

  const handleAppStateChange = (nextAppState: string) => {
    if (isFocusModeActive && nextAppState === 'background') {
      // User is trying to leave the app
      showBlockingNotification();
      logTemptation();
    }
  };

  async function showBlockingNotification() {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Focus Mode Active!",
        body: "Stay focused! Return to your task.",
        data: { data: 'goes here' },
      },
      trigger: null,
    });
  }

  async function logTemptation() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { error } = await supabase
          .from('focus_temptations')
          .insert([
            {
              user_id: user.id,
              session_start: focusStartTime,
              temptation_time: new Date(),
            }
          ]);
        
        if (error) throw error;
      }
    } catch (error) {
      console.error('Error logging temptation:', error);
    }
  }

  const toggleFocusMode = async () => {
    if (!isFocusModeActive && blockedApps.length === 0) {
      Alert.alert(
        "No Apps Selected",
        "Please select at least one app to block before starting focus mode."
      );
      return;
    }

    if (!isFocusModeActive) {
      const startTime = new Date();
      setFocusStartTime(startTime);
      
      // Create focus session in database
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from('focus_sessions')
            .insert([
              {
                user_id: user.id,
                start_time: startTime,
                blocked_apps: blockedApps,
              }
            ]);
          
          if (error) throw error;
        }
      } catch (error) {
        console.error('Error creating focus session:', error);
      }

      Alert.alert(
        "Focus Mode Activated",
        "We'll help you stay focused by tracking app usage attempts."
      );
    } else {
      // End focus session in database
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { error } = await supabase
            .from('focus_sessions')
            .update({ end_time: new Date() })
            .match({ user_id: user.id, start_time: focusStartTime });
          
          if (error) throw error;
        }
      } catch (error) {
        console.error('Error ending focus session:', error);
      }

      setFocusStartTime(null);
      setElapsedTime(0);
    }
    
    setIsFocusModeActive(!isFocusModeActive);
  };

  const toggleAppBlock = (appId: number) => {
    if (isFocusModeActive) {
      Alert.alert(
        "Focus Mode Active",
        "Please end focus mode before modifying blocked apps."
      );
      return;
    }

    setBlockedApps((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId]
    );
  };

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <View style={styles.container}>
      {/* Focus Mode Timer */}
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{formatTime(elapsedTime)}</Text>
        <Text style={styles.timerLabel}>Focus Time</Text>
      </View>

      {/* Focus Mode Toggle */}
      <View style={styles.toggleContainer}>
        <Text style={styles.toggleLabel}>Focus Mode</Text>
        <Switch
          value={isFocusModeActive}
          onValueChange={toggleFocusMode}
          trackColor={{ false: "#767577", true: "#81b0ff" }}
          thumbColor={isFocusModeActive ? "#0284c7" : "#f4f3f4"}
        />
      </View>

      {/* Blocked Apps List */}
      <View style={styles.blockedAppsContainer}>
        <Text style={styles.sectionTitle}>Blocked Apps</Text>
        <ScrollView style={styles.appList}>
          {COMMON_APPS.map((app) => (
            <TouchableOpacity
              key={app.id}
              style={[
                styles.appItem,
                blockedApps.includes(app.id) && styles.appItemSelected,
              ]}
              onPress={() => toggleAppBlock(app.id)}
            >
              <FontAwesome
                name={app.icon as any}
                size={24}
                color={blockedApps.includes(app.id) ? "#fff" : "#0284c7"}
              />
              <Text
                style={[
                  styles.appName,
                  blockedApps.includes(app.id) && styles.appNameSelected,
                ]}
              >
                {app.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Motivation Message */}
      {isFocusModeActive && (
        <View style={styles.motivationContainer}>
          <Text style={styles.motivationText}>
            Stay focused! You're doing great! 🎯
          </Text>
        </View>
      )}

      {/* Warning Modal */}
      <Modal
        visible={showBlockedAppWarning}
        transparent={true}
        animationType="slide"
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <FontAwesome name="exclamation-circle" size={50} color="#ef4444" />
            <Text style={styles.modalTitle}>Stay Focused!</Text>
            <Text style={styles.modalText}>
              {attemptedApp} is blocked during focus mode.
            </Text>
            <TouchableOpacity
              style={styles.modalButton}
              onPress={() => setShowBlockedAppWarning(false)}
            >
              <Text style={styles.modalButtonText}>Return to Focus</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#fff",
  },
  timerContainer: {
    alignItems: "center",
    marginVertical: 30,
  },
  timerText: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#0284c7",
  },
  timerLabel: {
    fontSize: 16,
    color: "#64748b",
    marginTop: 8,
  },
  toggleContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
    padding: 15,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
  },
  toggleLabel: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
  },
  blockedAppsContainer: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#64748b",
    marginBottom: 15,
  },
  appList: {
    flex: 1,
  },
  appItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    marginBottom: 10,
  },
  appItemSelected: {
    backgroundColor: "#0284c7",
  },
  appName: {
    marginLeft: 15,
    fontSize: 16,
    color: "#0f172a",
  },
  appNameSelected: {
    color: "#fff",
  },
  motivationContainer: {
    padding: 15,
    backgroundColor: "#e0f2fe",
    borderRadius: 12,
    marginTop: 20,
  },
  motivationText: {
    fontSize: 16,
    color: "#0284c7",
    textAlign: "center",
    fontWeight: "500",
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    width: '80%',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ef4444',
    marginVertical: 10,
  },
  modalText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
    color: '#374151',
  },
  modalButton: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
