import { StatusBar } from "expo-status-bar";
import { Provider } from "react-redux"; 
import { store } from "./redux/store";  
import { StyleSheet, Text, View } from "react-native";

export default function App() {
  return (
    <Provider store={store}>  {/* ✅ Wrap your app with the Redux store */}
      <View style={styles.container}>
        <Text>Hello World 2</Text>
        <StatusBar style="auto" />
      </View>
    </Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});