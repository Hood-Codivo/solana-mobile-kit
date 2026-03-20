import React, { useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SolanaProvider } from "./provider/SolanaProvider";
import { useWallet } from "./hooks/useWallet";

const LAMPORTS_PER_SOL = 1_000_000_000;

function shortAddress(value: string | null): string {
  if (!value) {
    return "-";
  }
  if (value.length < 12) {
    return value;
  }
  return `${value.slice(0, 6)}...${value.slice(-6)}`;
}

function PrimaryButton({
  label,
  onPress,
  disabled,
  subtle,
}: {
  label: string;
  onPress: () => void | Promise<void>;
  disabled?: boolean;
  subtle?: boolean;
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        subtle ? styles.subtleButton : styles.primaryButton,
        pressed && !disabled ? styles.buttonPressed : null,
        disabled ? styles.buttonDisabled : null,
      ]}
    >
      <Text style={[styles.buttonText, subtle ? styles.subtleText : null]}>
        {label}
      </Text>
    </Pressable>
  );
}

function Home() {
  const { wallet, connectWallet, getBalance } = useWallet();
  const [balance, setBalance] = useState<bigint | null>(null);
  const [busy, setBusy] = useState<false | "connect" | "balance">(false);

  const balanceSol = useMemo(() => {
    if (balance === null) {
      return "-";
    }
    return (Number(balance) / LAMPORTS_PER_SOL).toFixed(6);
  }, [balance]);

  const runAction = async (
    op: "connect" | "balance",
    action: () => Promise<void>,
  ) => {
    setBusy(op);
    try {
      await action();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unexpected wallet error.";
      Alert.alert("Solana Starter", message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.backdropOrbA} />
      <View style={styles.backdropOrbB} />

      <View style={styles.heroCard}>
        <Text style={styles.eyebrow}>Solana Mobile Starter</Text>
        <Text style={styles.title}>Kit-first Wallet Starter</Text>
        <Text style={styles.subtitle}>
          Production-lean starter with Mobile Wallet Adapter auth and Solana Kit
          RPC.
        </Text>
      </View>

      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Wallet</Text>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Status</Text>
          <Text style={styles.value}>
            {wallet.connected ? "Connected" : "Disconnected"}
          </Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Address</Text>
          <Text style={styles.mono}>{shortAddress(wallet.address)}</Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.label}>Balance</Text>
          <Text style={styles.value}>{balanceSol} SOL</Text>
        </View>

        <View style={styles.buttonRow}>
          <PrimaryButton
            label={busy === "connect" ? "Connecting..." : "Connect Wallet"}
            onPress={() => runAction("connect", connectWallet)}
            disabled={busy !== false}
          />
          <PrimaryButton
            label={busy === "balance" ? "Refreshing..." : "Get Balance"}
            onPress={() =>
              runAction("balance", async () => {
                const bal = await getBalance();
                setBalance(bal);
              })
            }
            disabled={!wallet.connected || busy !== false}
            subtle
          />
        </View>
      </View>

      <View style={styles.panelMuted}>
        <Text style={styles.panelMutedTitle}>Dev Build Only</Text>
        <Text style={styles.helper}>
          This app requires a custom dev build because Solana mobile
          dependencies use native modules.
        </Text>
      </View>

      {busy !== false ? (
        <View style={styles.loadingPill}>
          <ActivityIndicator color="#f6f8fb" />
        </View>
      ) : null}
    </ScrollView>
  );
}

export default function App() {
  return (
    <SolanaProvider>
      <Home />
    </SolanaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: "100%",
    backgroundColor: "#07111f",
    padding: 18,
    gap: 14,
  },
  backdropOrbA: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 999,
    right: -70,
    top: -40,
    backgroundColor: "rgba(0, 204, 255, 0.18)",
  },
  backdropOrbB: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 999,
    left: -60,
    top: 210,
    backgroundColor: "rgba(255, 163, 26, 0.14)",
  },
  heroCard: {
    marginTop: 8,
    backgroundColor: "#0c1b31",
    borderWidth: 1,
    borderColor: "#214167",
    borderRadius: 24,
    padding: 18,
    gap: 8,
  },
  eyebrow: {
    color: "#8ec5ff",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    fontWeight: "700",
  },
  title: {
    color: "#f6f8fb",
    fontSize: 30,
    lineHeight: 34,
    fontWeight: "800",
  },
  subtitle: {
    color: "#bdd5ee",
    fontSize: 14,
    lineHeight: 21,
  },
  panel: {
    backgroundColor: "#112744",
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: "#295381",
    gap: 10,
  },
  panelTitle: {
    color: "#f6f8fb",
    fontSize: 18,
    fontWeight: "700",
  },
  panelMuted: {
    backgroundColor: "#0e1c31",
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: "#273d5a",
    gap: 8,
  },
  panelMutedTitle: {
    color: "#f6f8fb",
    fontSize: 15,
    fontWeight: "700",
  },
  helper: {
    color: "#aac3dd",
    fontSize: 13,
    lineHeight: 19,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  label: {
    color: "#9ec0df",
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  value: {
    color: "#eff6ff",
    fontSize: 14,
    fontWeight: "700",
  },
  mono: {
    color: "#e8f1fb",
    fontFamily: "monospace",
    fontSize: 13,
    maxWidth: "66%",
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 6,
  },
  button: {
    minHeight: 46,
    borderRadius: 14,
    paddingHorizontal: 14,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#00a8e8",
  },
  subtleButton: {
    backgroundColor: "#1c3a5c",
    borderWidth: 1,
    borderColor: "#3c628c",
  },
  buttonText: {
    color: "#032038",
    fontWeight: "800",
    fontSize: 13,
  },
  subtleText: {
    color: "#d6e8fa",
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.45,
  },
  loadingPill: {
    position: "absolute",
    right: 16,
    bottom: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 999,
    backgroundColor: "rgba(4, 17, 31, 0.95)",
    borderWidth: 1,
    borderColor: "#2c5078",
  },
});
