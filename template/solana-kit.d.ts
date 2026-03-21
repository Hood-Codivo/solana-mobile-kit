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

declare module "@solana-mobile/mobile-wallet-adapter-protocol-web3js" {
  type WalletAccount = Record<string, unknown>;

  type AuthorizeResult = {
    accounts?: WalletAccount[];
  };

  type MobileWallet = {
    authorize(params: {
      chain?: string;
      identity: {
        name?: string;
        uri?: string;
        icon?: string;
      };
    }): Promise<AuthorizeResult>;
  };

  export function transact<T>(
    callback: (mobileWallet: MobileWallet) => Promise<T>,
  ): Promise<T>;
}

declare module "react" {
  export type ReactNode = unknown;
  export type SetStateAction<S> = S | ((prevState: S) => S);
  export type Dispatch<A> = (value: A) => void;

  export interface ProviderProps<T> {
    value: T;
    children?: ReactNode;
  }

  export interface Provider<T> {
    (props: ProviderProps<T>): unknown;
  }

  export interface Context<T> {
    Provider: Provider<T>;
  }

  export function createContext<T>(defaultValue: T): Context<T>;
  export function useMemo<T>(factory: () => T, deps: readonly unknown[]): T;
  export function useState<S>(
    initialState: S,
  ): [S, Dispatch<SetStateAction<S>>];

  const React: {
    createContext: typeof createContext;
    useMemo: typeof useMemo;
    useState: typeof useState;
  };

  export default React;
}

declare module "react/jsx-runtime" {
  export namespace JSX {
    type Element = unknown;
    interface IntrinsicElements {
      [elemName: string]: unknown;
    }
  }

  export const Fragment: unique symbol;
  export function jsx(type: unknown, props: unknown, key?: unknown): unknown;
  export function jsxs(type: unknown, props: unknown, key?: unknown): unknown;
}
