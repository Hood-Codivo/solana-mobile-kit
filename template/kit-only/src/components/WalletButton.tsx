import React from "react";
import { Button } from "react-native";
import { useWallet } from "../hooks/useWallet";

export default function WalletButton() {
  const { connectWallet } = useWallet();

  return <Button title="Connect Wallet UI" onPress={connectWallet} />;
}
