
import { Aptos, AptosConfig, Network, Account } from "@aptos-labs/ts-sdk";

// Configure Aptos client
const config = new AptosConfig({ network: Network.TESTNET });
export const aptos = new Aptos(config);

// Your deployed module address
export const MODULE_ADDRESS = "0xd92600c59a919bfb90ddfc974ba6f2f82fdaacdfc716d1a565901fc2a40864f7";

export interface UserProfile {
  nickname: string;
  avatarId: number;
  supportScore: number;
  opennessScore: number;
  totalSessions: number;
}

// Feedback types matching the smart contract
export enum FeedbackType {
  SUPPORTED = 1,
  NICE = 2,
  UNSAFE = 3,
}

export class AptosService {
  // Check if profile exists
  async profileExists(address: string): Promise<boolean> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::profile_exists`,
          typeArguments: [],
          functionArguments: [address],
        },
      });
      return result[0] as boolean;
    } catch (error) {
      console.error("Error checking profile:", error);
      return false;
    }
  }

  // Get user profile
  async getProfile(address: string): Promise<UserProfile | null> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::get_profile`,
          typeArguments: [],
          functionArguments: [address],
        },
      });

      return {
        nickname: result[0] as string,
        avatarId: result[1] as number,
        supportScore: result[2] as number,
        opennessScore: result[3] as number,
        totalSessions: result[4] as number,
      };
    } catch (error) {
      console.error("Error getting profile:", error);
      return null;
    }
  }

  // Get reputation scores
  async getReputation(address: string): Promise<{ supportScore: number; opennessScore: number } | null> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::get_reputation`,
          typeArguments: [],
          functionArguments: [address],
        },
      });

      return {
        supportScore: result[0] as number,
        opennessScore: result[1] as number,
      };
    } catch (error) {
      console.error("Error getting reputation:", error);
      return null;
    }
  }

  // Get matching score
  async getMatchingScore(address: string): Promise<number> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::get_matching_score`,
          typeArguments: [],
          functionArguments: [address],
        },
      });
      return result[0] as number;
    } catch (error) {
      console.error("Error getting matching score:", error);
      return 0;
    }
  }

  // Check if collection exists
  async collectionExists(address: string): Promise<boolean> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::collection_exists`,
          typeArguments: [],
          functionArguments: [address],
        },
      });
      return result[0] as boolean;
    } catch (error) {
      console.error("Error checking collection:", error);
      return false;
    }
  }

  // Check if user is flagged
  async isFlagged(address: string): Promise<boolean> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::is_flagged`,
          typeArguments: [],
          functionArguments: [address],
        },
      });
      return result[0] as boolean;
    } catch (error) {
      console.error("Error checking flagged status:", error);
      return false;
    }
  }

  // Get user's note hashes from blockchain
  async getNoteHashes(address: string): Promise<string[]> {
    try {
      const result = await aptos.view({
        payload: {
          function: `${MODULE_ADDRESS}::core::get_note_hashes`,
          typeArguments: [],
          functionArguments: [address],
        },
      });
      return result[0] as string[];
    } catch (error) {
      console.error("Error getting note hashes:", error);
      return [];
    }
  }
}

export const aptosService = new AptosService();
