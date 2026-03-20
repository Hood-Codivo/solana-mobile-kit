declare module "@solana/kit" {
  export function createSolanaRpc(url: string): {
    getBalance(address: unknown): {
      send(): Promise<{ value: bigint }>;
    };
  };

  export function address(value: string): unknown;

  export function getAddressDecoder(): {
    decode(bytes: Uint8Array, offset?: number): string;
  };
}
