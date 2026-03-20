import { useContext } from "react";
import { SolanaContext } from "../provider/SolanaProvider";

export const useWallet = () => {
  const ctx = useContext(SolanaContext);
  if (!ctx) throw new Error("Wrap app in SolanaProvider");
  return ctx;
};
