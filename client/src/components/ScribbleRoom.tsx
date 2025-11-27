import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useWallet } from "@/lib/WalletContext";
import { aptosService } from "@/lib/aptos";
import { io, Socket } from "socket.io-client";
import { Canvas } from "./Canvas";

interface Stroke {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  width: number;
  isEraser: boolean;
}

interface ScribbleRoomProps {
  roomName: string;
  partnerName?: string;
  sessionId: string;
  onBack: () => void;
  onComplete?: () => void;
}

export function ScribbleRoom({
  roomName,
  partnerName,
  sessionId,
  onBack,
  onComplete,
}: ScribbleRoomProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [isCollaborative] = useState(!!partnerName);
  const [isMinting, setIsMinting] = useState(false);
  const { account, createCollection, createProfile } = useWallet();
  const { toast } = useToast();

  useEffect(() => {
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    // Extract room ID from session ID (format: session:roomId:timestamp)
    const roomId = sessionId.split(":")[1] || sessionId;

    newSocket.on("connect", () => {
      newSocket.emit("join_scribble", {
        roomId,
        address: account,
        nickname: partnerName || "Solo",
        isCollaborative: !!partnerName,
      });
    });

    newSocket.on("remote_stroke", (stroke: Stroke) => {
      setStrokes((prev) => [...prev, stroke]);
    });

    newSocket.on("drawing_history", (drawings: any[]) => {
      if (drawings.length > 0) {
        try {
          const lastDrawing = drawings[drawings.length - 1];
          const parsedStrokes = JSON.parse(lastDrawing.strokes);
          setStrokes(parsedStrokes);
        } catch (error) {
          console.error("Error loading drawing history:", error);
        }
      }
    });

    newSocket.on("drawing_saved", ({ drawingId }) => {
      toast({
        title: "Drawing saved!",
        description: "Your drawing has been saved to the database.",
      });
    });

    return () => {
      newSocket.close();
    };
  }, [sessionId, account, partnerName, toast]);

  const handleStrokeAdded = (stroke: Stroke) => {
    setStrokes((prev) => [...prev, stroke]);
    // Extract room ID from session ID (format: session:roomId:timestamp)
    const roomId = sessionId.split(":")[1] || sessionId;
    socket?.emit("scribble_stroke", { stroke, roomId });
  };

  const handleSave = async (imageData: string) => {
    if (!socket) return;
    // Extract room ID from session ID (format: session:roomId:timestamp)
    const roomId = sessionId.split(":")[1] || sessionId;
    socket.emit("save_drawing", {
      roomId,
      strokes: JSON.stringify(strokes),
      isCollaborative,
    });
  };

  // const handleMintNFT = async (imageData: string) => {
  //   if (!imageData || !account) {
  //     toast({
  //       title: "Error",
  //       description: "No drawing to mint",
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   setIsMinting(true);
  //   try {
  //     const ipfsResponse = await fetch("/api/ipfs/upload", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ canvasData: imageData }),
  //     });

  //     if (!ipfsResponse.ok) {
  //       throw new Error("IPFS upload failed");
  //     }

  //     const { cid } = await ipfsResponse.json();

  //     if (socket) {
  //       socket.emit("save_drawing", {
  //         roomId: sessionId,
  //         strokes: JSON.stringify(strokes),
  //         isCollaborative,
  //       });
  //     }

  //     const aptosWindow = window as any;
  //     if (aptosWindow.aptos) {
  //       const txnHash = await aptosWindow.aptos.signAndSubmitTransaction({
  //         data: {
  //           function:
  //             "0xd92600c59a919bfb90ddfc974ba6f2f82fdaacdfc716d1a565901fc2a40864f7::core::mint_scribble",
  //           typeArguments: [],
  //           functionArguments: [
  //             cid,
  //             `https://gateway.pinata.cloud/ipfs/${cid}`,
  //             isCollaborative ? partnerName || "Solo" : "Solo",
  //           ],
  //         },
  //       });

  //       toast({
  //         title: "NFT Minted!",
  //         description: `Transaction: ${txnHash}`,
  //       });
  //     }
  //   } catch (error) {
  //     console.error("Minting error:", error);
  //     toast({
  //       title: "Error",
  //       description: "Failed to mint NFT. Check console.",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setIsMinting(false);
  //   }
  // };
  //---issue in nft
  // const handleMintNFT = async (imageData: string) => {
  //   if (!imageData || !account) {
  //     toast({
  //       title: "Error",
  //       description: "No drawing to mint",
  //       variant: "destructive",
  //     });
  //     return;
  //   }

  //   setIsMinting(true);
  //   try {
  //     // Step 1: Check if collection exists, create if needed
  //     toast({
  //       title: "Setting up...",
  //       description: "Checking NFT collection...",
  //     });

  //     const collectionExists = await aptosService.collectionExists(account);

  //     if (!collectionExists) {
  //       toast({
  //         title: "Setting up...",
  //         description: "Initializing NFT collection (this may take a moment)...",
  //       });

  //       try {
  //         await createCollection();
  //         console.log("Collection created successfully");
  //       } catch (err: any) {
  //         console.error("Collection creation failed:", err?.message || err);
  //         throw new Error(`Failed to set up collection: ${err?.message || "Unknown error"}`);
  //       }
  //     } else {
  //       console.log("Collection already exists");
  //     }

  //     // Step 2: Create profile if needed
  //     toast({
  //       title: "Setting up...",
  //       description: "Checking user profile...",
  //     });
  //     try {
  //       const profileExists = await aptosService.profileExists(account);
  //       if (!profileExists) {
  //         await createProfile("Artist", 0);
  //         console.log("Profile created successfully");
  //       } else {
  //         console.log("Profile already exists");
  //       }
  //     } catch (err: any) {
  //       const errMsg = err?.message?.toLowerCase() || "";
  //       // Only allow "already exists" errors
  //       if (!errMsg.includes("already exists") && !errMsg.includes("E_PROFILE_EXISTS")) {
  //         console.error("Profile creation failed:", err?.message || err);
  //         throw new Error(`Failed to set up profile: ${err?.message || "Unknown error"}`);
  //       }
  //     }

  //     // Step 3: Upload to IPFS
  //     const ipfsResponse = await fetch("/api/ipfs/upload", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({ canvasData: imageData }),
  //     });

  //     if (!ipfsResponse.ok) {
  //       throw new Error("IPFS upload failed");
  //     }

  //     const { cid } = await ipfsResponse.json();

  //     if (socket) {
  //       socket.emit("save_drawing", {
  //         roomId: sessionId,
  //         strokes: JSON.stringify(strokes),
  //         isCollaborative,
  //       });
  //     }

  //     const aptosWindow = window as any;
  //     if (aptosWindow.aptos) {
  //       // Generate a session ID (timestamp-based)
  //       const sessionIdNum = Math.floor(Date.now() / 1000);

  //       // Build participant list - for solo, just include self
  //       const participants = [account];

  //       console.log("Minting with params:", {
  //         sessionId: sessionIdNum,
  //         participants,
  //         roomName,
  //         cid,
  //       });

  //       // Use the transaction payload format
  //       const payload = {
  //         type: "entry_function_payload",
  //         function:
  //           "0xd92600c59a919bfb90ddfc974ba6f2f82fdaacdfc716d1a565901fc2a40864f7::core::mint_group_scribble",
  //         type_arguments: [],
  //         arguments: [
  //           sessionIdNum, // session_id: u64 (as number)
  //           participants, // participant_addresses: vector<address>
  //           roomName, // room_name: String
  //           cid, // canvas_ipfs_cid: String
  //         ],
  //       };

  //       const response =
  //         await aptosWindow.aptos.signAndSubmitTransaction(payload);

  //       console.log("Mint response:", response);

  //       toast({
  //         title: "NFT Minted!",
  //         description: `Transaction hash: ${response.hash || response}`,
  //       });
  //     }
  //   } catch (error) {
  //     console.error("Minting error:", error);
  //     toast({
  //       title: "Error",
  //       description:
  //         error instanceof Error ? error.message : "Failed to mint NFT",
  //       variant: "destructive",
  //     });
  //   } finally {
  //     setIsMinting(false);
  //   }
  // };

  const handleMintNFT = async (imageData: string) => {
    if (!imageData || !account) {
      toast({
        title: "Error",
        description: "No drawing to mint",
        variant: "destructive",
      });
      return;
    }

    setIsMinting(true);

    try {
      // Step 1: Check if profile exists, create if needed
      toast({
        title: "Setting up...",
        description: "Checking user profile...",
      });

      try {
        const profileExists = await aptosService.profileExists(account);
        if (!profileExists) {
          await createProfile("Artist", 0);
          console.log("Profile created successfully");
        } else {
          console.log("Profile already exists");
        }
      } catch (err: any) {
        const errMsg = err?.message?.toLowerCase() || "";
        // Only allow "already exists" errors
        if (
          !errMsg.includes("already exists") &&
          !errMsg.includes("e_profile_exists")
        ) {
          console.error("Profile creation failed:", err?.message || err);
          throw new Error(
            `Failed to set up profile: ${err?.message || "Unknown error"}`,
          );
        }
      }

      // ✅ REPLACED WITH WORKING IPFS LOGIC
      toast({
        title: "Uploading...",
        description: "Uploading artwork to IPFS...",
      });

      const ipfsResponse = await fetch("/api/ipfs/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ canvasData: imageData }),
      });

      if (!ipfsResponse.ok) {
        throw new Error("IPFS upload failed");
      }

      const { cid } = await ipfsResponse.json();
      console.log("IPFS CID:", cid);

      // Save drawing to database if socket is available
      if (socket) {
        socket.emit("save_drawing", {
          roomId: sessionId,
          strokes: JSON.stringify(strokes),
          isCollaborative,
        });
      }

      // Step 3: Mint NFT
      toast({
        title: "Minting...",
        description: "Creating your NFT on-chain...",
      });

      const aptosWindow = window as any;
      if (!aptosWindow.aptos) {
        throw new Error("Petra wallet not found");
      }

      // Generate a session ID (timestamp-based)
      const sessionIdNum = Math.floor(Date.now() / 1000);

      // Build participant list - for solo, just include self
      const participants = [account];

      console.log("Minting with params:", {
        sessionId: sessionIdNum,
        participants,
        roomName,
        cid,
      });

      // Use the correct transaction payload format
      const payload = {
        type: "entry_function_payload",
        function:
          "0xd92600c59a919bfb90ddfc974ba6f2f82fdaacdfc716d1a565901fc2a40864f7::core::mint_group_scribble",
        type_arguments: [],
        arguments: [
          sessionIdNum.toString(), // session_id: u64 (must be string for wallet)
          participants, // participant_addresses: vector<address>
          roomName, // room_name: String
          cid, // canvas_ipfs_cid: String
        ],
      };

      const response =
        await aptosWindow.aptos.signAndSubmitTransaction(payload);
      console.log("Mint response:", response);

      // Wait for transaction to be confirmed
      if (response.hash) {
        toast({
          title: "Confirming...",
          description: "Waiting for transaction confirmation...",
        });

        try {
          await aptosWindow.aptos.waitForTransaction(response.hash);
        } catch (waitError) {
          console.warn("Could not wait for transaction:", waitError);
        }
      }

      toast({
        title: "NFT Minted Successfully! ",
        description: (
          <div>
            <p>Your artwork has been minted as an NFT!</p>
            {response.hash && (
              <a
                href={`https://explorer.aptoslabs.com/txn/${response.hash}?network=testnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 underline mt-2 block"
              >
                View on Explorer
              </a>
            )}
          </div>
        ),
      });
    } catch (error) {
      console.error("Minting error:", error);

      let errorMessage = "Failed to mint NFT";

      if (error instanceof Error) {
        errorMessage = error.message;
      } else if (typeof error === "string") {
        errorMessage = error;
      }

      // Parse common Aptos errors
      if (errorMessage.includes("E_PROFILE_NOT_FOUND")) {
        errorMessage = "Please create a profile first";
      } else if (errorMessage.includes("ENOT_OBJECT_OWNER")) {
        errorMessage = "Collection permissions error - please contact support";
      } else if (errorMessage.includes("insufficient balance")) {
        errorMessage = "Insufficient APT balance for transaction fee";
      }

      toast({
        title: "Minting Failed",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <div className="min-h-screen grain-texture flex flex-col">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              data-testid="button-back"
              className="rounded-full hover-elevate"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-serif">{roomName}</h1>
              <p className="text-sm text-muted-foreground">
                {isCollaborative
                  ? `Drawing with ${partnerName}`
                  : "Solo drawing"}
              </p>
            </div>
          </div>

          {/* Mint Button - Top Right */}
          <Button
            onClick={() => {
              const canvas = document.querySelector(
                "canvas",
              ) as HTMLCanvasElement;
              handleMintNFT(canvas.toDataURL("image/png"));
            }}
            disabled={isMinting}
            className="gap-2"
            data-testid="button-mint-nft"
          >
            <Sparkles className="h-4 w-4" />
            {isMinting ? "Minting..." : "Mint as NFT"}
          </Button>
        </div>
      </header>

      {/* Canvas Area */}
      <main className="flex-1 overflow-auto p-4">
        <div className="max-w-6xl mx-auto">
          <Canvas
            roomId={sessionId}
            isCollaborative={isCollaborative}
            onStrokeAdded={handleStrokeAdded}
            strokes={strokes}
            onSave={handleSave}
          />
        </div>
      </main>
    </div>
  );
}
