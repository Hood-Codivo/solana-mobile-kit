import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SolanaProvider } from "./provider/SolanaProvider";
import WalletButton from "./components/WalletButton";

function WalletUIScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.backdropOrb} />
      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>Wallet UI Variant</Text>
        <Text style={styles.title}>Ready-to-brand Solana starter</Text>
        <Text style={styles.subtitle}>
          Use this as your polished baseline and expand with send, airdrop, and
          signing flows.
        </Text>
      </View>
      <View style={styles.panel}>
        <Text style={styles.section}>Quick action</Text>
        <WalletButton />
      </View>
    </ScrollView>
  );
}

export default function App() {
  return (
    <SolanaProvider>
      <WalletUIScreen />
    </SolanaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: "100%",
    backgroundColor: "#081324",
    padding: 18,
    gap: 14,
  },
  backdropOrb: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    right: -75,
    top: -30,
    backgroundColor: "rgba(0, 184, 212, 0.2)",
  },
  heroCard: {
    backgroundColor: "#0f223d",
    borderRadius: 24,
    borderWidth: 1,
    borderColor: "#2a4e78",
    padding: 18,
    gap: 8,
  },
  eyebrow: {
    color: "#9bd8ff",
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  title: {
    color: "#f5f9ff",
    fontSize: 27,
    lineHeight: 32,
    fontWeight: "800",
  },
  subtitle: {
    color: "#bfd8f3",
    fontSize: 14,
    lineHeight: 20,
  },
  panel: {
    backgroundColor: "#132c4d",
    borderWidth: 1,
    borderColor: "#365b88",
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  section: {
    color: "#eef6ff",
    fontSize: 15,
    fontWeight: "700",
  },
});
