import {
  createContext,
  useContext,
  ReactNode,
  useMemo,
} from "react";
import { useWallet as useAptosWallet } from "@aptos-labs/wallet-adapter-react";
import { aptos, MODULE_ADDRESS } from "./aptos";

interface WalletContextType {
  account: string | null;
  connected: boolean;
  walletInstalled: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  signMessage: (args: {
    message: string;
    nonce: string;
  }) => Promise<{
    signature: string;
    fullMessage: string;
  }>;
  createCollection: () => Promise<void>;
  createProfile: (nickname: string, avatarId: number) => Promise<void>;
  submitFeedback: (
    partnerId: string,
    feedbackType: number,
    sessionId: number
  ) => Promise<void>;
  mintScribble: (
    sessionId: number,
    partnerId: string,
    roomName: string,
    ipfsCid: string
  ) => Promise<void>;
  addNoteHash: (sessionId: number, contentHash: string) => Promise<void>;
}


const WalletContext = createContext<WalletContextType | undefined>(undefined);

export function WalletProvider({ children }: { children: ReactNode }) {
  const {
    account,
    connected,
    wallets,
    connect,
    disconnect,
    signAndSubmitTransaction,
    signMessage,
  } = useAptosWallet();

  const walletInstalled = wallets.length > 0;
  const accountAddress = account?.address?.toString() ?? null;

  const submitTx = async (payload: any) => {
    if (!accountAddress) throw new Error("Wallet not connected");

    const response = await signAndSubmitTransaction({
      sender: accountAddress,
      data: payload,
    });

    await aptos.waitForTransaction({
      transactionHash: response.hash,
    });
  };

  const createCollection = async () => {
    await submitTx({
      function: `${MODULE_ADDRESS}::core::create_collection_entry`,
      typeArguments: [],
      functionArguments: [],
    });
  };

  const createProfile = async (nickname: string, avatarId: number) => {
    await submitTx({
      function: `${MODULE_ADDRESS}::core::create_profile`,
      typeArguments: [],
      functionArguments: [nickname, avatarId],
    });
  };

  const submitFeedback = async (
    partnerId: string,
    feedbackType: number,
    sessionId: number
  ) => {
    await submitTx({
      function: `${MODULE_ADDRESS}::core::submit_feedback`,
      typeArguments: [],
      functionArguments: [partnerId, feedbackType, sessionId],
    });
  };

  const mintScribble = async (
    sessionId: number,
    partnerId: string,
    roomName: string,
    ipfsCid: string
  ) => {
    await submitTx({
      function: `${MODULE_ADDRESS}::core::mint_scribble`,
      typeArguments: [],
      functionArguments: [sessionId, partnerId, roomName, ipfsCid],
    });
  };

  const addNoteHash = async (sessionId: number, contentHash: string) => {
    const hashBytes = Array.from(
      new Uint8Array(
        contentHash.match(/.{1,2}/g)?.map(b => parseInt(b, 16)) ?? []
      )
    );

    await submitTx({
      function: `${MODULE_ADDRESS}::core::add_note_hash`,
      typeArguments: [],
      functionArguments: [sessionId, hashBytes],
    });
  };

  const value = useMemo(
    () => ({
      account: accountAddress,
      connected,
      walletInstalled,
      connect: async () => {
        await connect();
      },
      disconnect,
      signMessage,
      createCollection,
      createProfile,
      submitFeedback,
      mintScribble,
      addNoteHash,
    }),
    [accountAddress, connected, walletInstalled]
  );

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return ctx;
}
