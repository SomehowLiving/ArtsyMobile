
import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { aptosService, MODULE_ADDRESS, aptos } from "./aptos";

interface WalletContextType {
  account: string | null;
  connected: boolean;
  walletInstalled: boolean;
  connect: () => Promise<void>;
  disconnect: () => void;
  createCollection: () => Promise<void>;
  createProfile: (nickname: string, avatarId: number) => Promise<void>;
  submitFeedback: (partnerId: string, feedbackType: number, sessionId: number) => Promise<void>;
  mintScribble: (sessionId: number, partnerId: string, roomName: string, ipfsCid: string) => Promise<void>;
  addNoteHash: (sessionId: number, contentHash: string) => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

declare global {
  interface Window {
    aptos?: any;
  }
}

export function WalletProvider({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [walletInstalled, setWalletInstalled] = useState(false);

  useEffect(() => {
    // Check if wallet is installed
    setWalletInstalled(!!window.aptos);

    // Check if already connected
    if (window.aptos) {
      window.aptos.account().then((acc: any) => {
        if (acc) {
          setAccount(acc.address);
          setConnected(true);
        }
      }).catch(() => {});
    }
  }, []);

  const connect = async () => {
    if (!window.aptos) {
      throw new Error("Petra wallet not installed");
    }

    try {
      const response = await window.aptos.connect();
      setAccount(response.address);
      setConnected(true);
    } catch (error) {
      console.error("Failed to connect wallet:", error);
      throw error;
    }
  };

  const disconnect = async () => {
    if (window.aptos) {
      await window.aptos.disconnect();
    }
    setAccount(null);
    setConnected(false);
  };

  const createCollection = async () => {
    if (!window.aptos || !account) {
      throw new Error("Wallet not connected");
    }

    const payload = {
      type: "entry_function_payload",
      function: `${MODULE_ADDRESS}::core::create_collection_entry`,
      type_arguments: [],
      arguments: [],
    };

    try {
      const response = await window.aptos.signAndSubmitTransaction({ payload });
      await aptos.waitForTransaction({
        transactionHash: response.hash
      });
    } catch (error) {
      console.error("Failed to create collection:", error);
      throw error;
    }
  };

  const createProfile = async (nickname: string, avatarId: number) => {
    if (!window.aptos || !account) {
      throw new Error("Wallet not connected");
    }

    const payload = {
      type: "entry_function_payload",
      function: `${MODULE_ADDRESS}::core::create_profile`,
      type_arguments: [],
      arguments: [nickname, avatarId],
    };

    try {
      // Use the new API format
      const response = await window.aptos.signAndSubmitTransaction({ payload });
      
      // Wait for transaction using the SDK
      await aptos.waitForTransaction({
        transactionHash: response.hash
      });
    } catch (error) {
      console.error("Failed to create profile:", error);
      throw error;
    }
  };

  const submitFeedback = async (partnerId: string, feedbackType: number, sessionId: number) => {
    if (!window.aptos || !account) {
      throw new Error("Wallet not connected");
    }

    const payload = {
      type: "entry_function_payload",
      function: `${MODULE_ADDRESS}::core::submit_feedback`,
      type_arguments: [],
      arguments: [partnerId, feedbackType, sessionId],
    };

    try {
      const response = await window.aptos.signAndSubmitTransaction({ payload });
      await aptos.waitForTransaction({
        transactionHash: response.hash
      });
    } catch (error) {
      console.error("Failed to submit feedback:", error);
      throw error;
    }
  };

  const mintScribble = async (sessionId: number, partnerId: string, roomName: string, ipfsCid: string) => {
    if (!window.aptos || !account) {
      throw new Error("Wallet not connected");
    }

    const payload = {
      type: "entry_function_payload",
      function: `${MODULE_ADDRESS}::core::mint_scribble`,
      type_arguments: [],
      arguments: [sessionId, partnerId, roomName, ipfsCid],
    };

    try {
      const response = await window.aptos.signAndSubmitTransaction({ payload });
      await aptos.waitForTransaction({
        transactionHash: response.hash
      });
    } catch (error) {
      console.error("Failed to mint scribble:", error);
      throw error;
    }
  };

  const addNoteHash = async (sessionId: number, contentHash: string) => {
    if (!window.aptos || !account) {
      throw new Error("Wallet not connected");
    }

    // Convert hex string to byte array
    const hashBytes = new Uint8Array(
      contentHash.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []
    );

    const payload = {
      type: "entry_function_payload",
      function: `${MODULE_ADDRESS}::core::add_note_hash`,
      type_arguments: [],
      arguments: [sessionId, Array.from(hashBytes)],
    };

    try {
      const response = await window.aptos.signAndSubmitTransaction({ payload });
      await aptos.waitForTransaction({
        transactionHash: response.hash
      });
    } catch (error) {
      console.error("Failed to add note hash:", error);
      throw error;
    }
  };

  return (
    <WalletContext.Provider
      value={{
        account,
        connected,
        walletInstalled,
        connect,
        disconnect,
        createCollection,
        createProfile,
        submitFeedback,
        mintScribble,
        addNoteHash,
      }}
    >
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
}
