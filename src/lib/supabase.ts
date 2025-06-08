import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY } from "@env";
import axios from "axios";

const supabaseUrl = EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = EXPO_PUBLIC_SUPABASE_ANON_KEY;

console.log("🔍 Supabase Debug Info:");
console.log(
  "URL:",
  supabaseUrl ? `${supabaseUrl.substring(0, 20)}...` : "MISSING",
);
console.log(
  "Key:",
  supabaseAnonKey ? `${supabaseAnonKey.substring(0, 20)}...` : "MISSING",
);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase URL or anon key");
}

// If you continue to experience network errors, uncomment the axios fallback below
// import axios from 'axios';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  // Axios fallback for network request issues
  global: {
    fetch: async (url, config) => {
      try {
        const result = await axios({
          url: url as string,
          method: (config?.method || "GET") as any,
          headers: config?.headers as Record<string, string>,
          data: config?.body,
        });
        const responseBody = JSON.stringify(result.data);
        const headers = new Headers();
        Object.entries(result.headers).forEach(([key, value]) => {
          headers.append(key, value as string);
        });
        return new Response(responseBody, {
          headers,
          status: result.status,
          statusText: result.statusText,
        });
      } catch (error: any) {
        return new Response(
          JSON.stringify({
            message: error.message,
            name: error.name,
            status: error.response?.status || 500,
          }),
          {
            status: error.response?.status || 500,
            statusText: error.message,
          },
        );
      }
    },
  },
});
