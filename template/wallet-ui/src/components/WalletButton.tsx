import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text } from "react-native";
import { useWallet } from "../hooks/useWallet";

export default function WalletButton() {
  const { connectWallet } = useWallet();
  const [loading, setLoading] = useState(false);

  const onPress = async () => {
    setLoading(true);
    try {
      await connectWallet();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected wallet error.";
      Alert.alert("Wallet", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={loading}
      style={({ pressed }) => [
        styles.button,
        pressed && !loading ? styles.buttonPressed : null,
        loading ? styles.buttonDisabled : null,
      ]}
    >
      <Text style={styles.label}>
        {loading ? "Connecting..." : "Connect Wallet"}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 46,
    borderRadius: 14,
    backgroundColor: "#00a8e8",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  label: {
    color: "#032038",
    fontSize: 14,
    fontWeight: "800",
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
