import React, { useState, useEffect } from "react";
import { View, Text, Button, StyleSheet } from "react-native";

const AutoIncrementCounter: React.FC = () => {
  const [count, setCount] = useState <number> (0); // Explicitly type the state as number
  const [isRunning, setIsRunning] = useState <boolean> (false); // Explicitly type the state as boolean

  useEffect(() => {
    let interval: NodeJS.Timeout; // Explicitly type `interval` as NodeJS.Timeout

    if (isRunning) {
      // Set up an interval to increment the count every second
      interval = setInterval(() => {
        setCount((prevCount) => prevCount + 1);
      }, 1000);
    }

    // Cleanup: Clear the interval when the component unmounts or `isRunning` changes
    return () => {
      clearInterval(interval);
    };
  }, [isRunning]); // Dependency array ensures this effect runs when `isRunning` changes

  return (
    <View style={styles.container}>
      <Text style={styles.text}>Count: {count}</Text>
      <Button
        title={isRunning ? "Pause Auto-Increment" : "Start Auto-Increment"}
        onPress={() => setIsRunning(!isRunning)}
      />
      <Button title="Reset" onPress={() => setCount(0)} color="red" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f0f8ff",
    minWidth: 200,
    maxHeight: 150,
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.86,
  },
  text: {
    fontSize: 24,
    marginBottom: 20,
  },
});

export default AutoIncrementCounter;
