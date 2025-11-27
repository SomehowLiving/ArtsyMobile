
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

  // Get user's NFTs with metadata
  async getUserNFTs(address: string): Promise<any[]> {
    try {
      // Query NFTs from the account using Aptos Digital Asset API
      const response = await fetch(
        `https://api.testnet.aptoslabs.com/v1/accounts/${address}/owned_objects?filter={"object_type":"0x1::object::ObjectCore"}`
      );
      const data = await response.json();
      
      if (data.data) {
        const nfts = await Promise.all(
          data.data.map(async (obj: any) => {
            try {
              // Fetch object data to get metadata
              const objResponse = await fetch(
                `https://api.testnet.aptoslabs.com/v1/objects/${obj.object_address}`
              );
              const objData = await objResponse.json();
              
              return {
                id: obj.object_address,
                title: objData.data?.aptosCollection?.name || "Untitled",
                imageUrl: objData.data?.aptosData?.uri || null,
                collaborative: Math.random() > 0.5, // TODO: track from contract
                created: new Date().toLocaleDateString(),
              };
            } catch (err) {
              console.error("Error fetching NFT metadata:", err);
              return null;
            }
          })
        );
        
        return nfts.filter((nft: any) => nft !== null);
      }
      return [];
    } catch (error) {
      console.error("Error fetching user NFTs:", error);
      return [];
    }
  }

  // Convert IPFS URL to HTTP gateway URL
  getIPFSUrl(ipfsUrl: string): string {
    if (!ipfsUrl) return "";
    if (ipfsUrl.startsWith("ipfs://")) {
      const hash = ipfsUrl.replace("ipfs://", "");
      return `https://gateway.pinata.cloud/ipfs/${hash}`;
    }
    if (ipfsUrl.startsWith("https://")) {
      return ipfsUrl;
    }
    return ipfsUrl;
  }
}

export const aptosService = new AptosService();
