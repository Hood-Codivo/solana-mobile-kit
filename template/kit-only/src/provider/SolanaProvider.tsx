import React, { createContext, useMemo, useState, type ReactNode } from "react";
import { createSolanaRpc, address, getAddressDecoder } from "@solana/kit";
import { Buffer } from "buffer";
import { transact } from "@solana-mobile/mobile-wallet-adapter-protocol-web3js";

const RPC_URL =
  process.env.EXPO_PUBLIC_RPC_URL ?? "https://api.devnet.solana.com";

type WalletState = {
  address: string | null;
  connected: boolean;
};

type SolanaContextValue = {
  wallet: WalletState;
  connectWallet: () => Promise<void>;
  getBalance: () => Promise<bigint | null>;
};

export const SolanaContext = createContext<SolanaContextValue | null>(null);

function normalizeBase64Value(value: string): Uint8Array | null {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const remainder = normalized.length % 4;
  const padded =
    remainder === 0
      ? normalized
      : normalized.padEnd(normalized.length + (4 - remainder), "=");

  try {
    const bytes = Uint8Array.from(Buffer.from(padded, "base64"));
    return bytes.length === 32 ? bytes : null;
  } catch {
    return null;
  }
}

function pickRpcAddress(account: unknown): string | null {
  if (!account || typeof account !== "object") {
    return null;
  }

  const candidateKeys = [
    "display_address",
    "displayAddress",
    "address",
  ] as const;

  for (const key of candidateKeys) {
    const value = (account as Record<string, unknown>)[key];

    // Handle string values from either wallet-standard (base58) or MWA protocol (base64/base64url).
    if (typeof value === "string") {
      try {
        address(value);
        return value;
      } catch {
        const decodedBytes = normalizeBase64Value(value);
        if (decodedBytes) {
          try {
            const decoded = getAddressDecoder().decode(decodedBytes);
            address(decoded);
            return decoded;
          } catch {
            // Try next candidate key.
          }
        }
      }
      continue;
    }

    // Handle raw public key bytes.
    if (value instanceof Uint8Array && value.length === 32) {
      try {
        const decoded = getAddressDecoder().decode(value);
        address(decoded);
        return decoded;
      } catch {
        // Try next candidate key.
      }
    }
  }

  return null;
}

export function SolanaProvider({ children }: { children: ReactNode }) {
  const rpc = useMemo(() => createSolanaRpc(RPC_URL), []);

  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    connected: false,
  });

  const connectWallet = async () => {
    const result = await transact(async (mobileWallet) => {
      return mobileWallet.authorize({
        chain: "solana:devnet",
        identity: {
          name: "Solana Starter",
        },
      });
    });

    const account = result.accounts?.[0];
    const normalizedAddress = pickRpcAddress(account);

    if (!normalizedAddress) {
      throw new Error(
        "Wallet connected, but no valid base58 account address was returned.",
      );
    }

    setWallet({
      address: normalizedAddress,
      connected: true,
    });
  };

  const getBalance = async () => {
    if (!wallet.address) {
      throw new Error("Connect wallet first.");
    }

    const { value } = await rpc.getBalance(address(wallet.address)).send();
    return value;
  };

  return (
    <SolanaContext.Provider
      value={{
        wallet,
        connectWallet,
        getBalance,
      }}
    >
      {children}
    </SolanaContext.Provider>
  );
}
