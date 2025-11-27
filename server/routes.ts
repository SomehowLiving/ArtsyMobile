import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { matchingService } from "./matching";

export async function registerRoutes(app: Express): Promise<Server> {
  // Matching endpoint
  app.post("/api/matching/join", async (req, res) => {
    try {
      const { userId, roomId, matchingScore } = req.body;
      
      const result = await matchingService.joinQueue(userId, roomId, matchingScore);
      res.json(result);
    } catch (error) {
      console.error("Matching error:", error);
      res.status(500).json({ error: "Matching failed" });
    }
  });

  // Leave queue endpoint
  app.post("/api/matching/leave", async (req, res) => {
    try {
      const { userId } = req.body;
      await matchingService.leaveQueue(userId);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to leave queue" });
    }
  });

  // Get session info
  app.get("/api/session/:sessionId", async (req, res) => {
    try {
      const sessionId = parseInt(req.params.sessionId);
      const session = await matchingService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ error: "Session not found" });
      }
      
      res.json(session);
    } catch (error) {
      res.status(500).json({ error: "Session not found" });
    }
  });

  // Upload canvas to IPFS via Pinata
  app.post("/api/ipfs/upload", async (req, res) => {
    try {
      const { canvasData } = req.body;
      
      if (!canvasData) {
        return res.status(400).json({ error: "No canvas data provided" });
      }

      const apiKey = process.env.IPFS_API_KEY;
      const apiSecret = process.env.IPFS_API_SECRET;

      if (!apiKey || !apiSecret) {
        console.error("Missing IPFS credentials");
        return res.status(500).json({ error: "IPFS not configured" });
      }

      // Convert base64 canvas data to buffer
      const base64Data = canvasData.replace(/^data:image\/png;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");

      // Create FormData for Pinata
      const formData = new FormData();
      const file = new File([buffer], `scribble-${Date.now()}.png`, { type: "image/png" });
      formData.append("file", file);
      formData.append("pinataMetadata", JSON.stringify({
        name: "Empath Haven Scribble",
        keyvalues: {
          app: "empath-haven",
          type: "scribble",
          timestamp: Date.now().toString(),
        },
      }));

      // Upload to Pinata
      const response = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
        method: "POST",
        headers: {
          "pinata_api_key": apiKey,
          "pinata_secret_api_key": apiSecret,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.text();
        console.error("Pinata upload error:", error);
        return res.status(500).json({ error: "IPFS upload failed" });
      }

      const data = await response.json() as { IpfsHash: string };
      const cid = data.IpfsHash;

      res.json({
        cid,
        url: `ipfs://${cid}`,
        gateway: `https://gateway.pinata.cloud/ipfs/${cid}`,
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ error: "Upload failed" });
    }
  });

  // Get drawings by room
  app.get("/api/drawings/room/:roomId", async (req, res) => {
    try {
      const { roomId } = req.params;
      const drawings = await storage.getDrawingsByRoom(roomId);
      res.json(drawings);
    } catch (error) {
      console.error("Error fetching drawings:", error);
      res.status(500).json({ error: "Failed to fetch drawings" });
    }
  });

  // Save drawing endpoint (alternative to socket)
  app.post("/api/drawings/save", async (req, res) => {
    try {
      const { roomId, creatorAddress, strokes, isCollaborative, collaborators } = req.body;

      const drawing = await storage.saveDrawing({
        roomId,
        creatorAddress,
        strokes: typeof strokes === "string" ? strokes : JSON.stringify(strokes),
        isCollaborative: isCollaborative ? 1 : 0,
        collaborators: collaborators ? JSON.stringify(collaborators) : null,
      });

      res.json({ drawingId: drawing.id });
    } catch (error) {
      console.error("Error saving drawing:", error);
      res.status(500).json({ error: "Failed to save drawing" });
    }
  });

  // Update NFT hash
  app.patch("/api/drawings/:drawingId/nft", async (req, res) => {
    try {
      const { drawingId } = req.params;
      const { transactionHash } = req.body;

      await storage.updateDrawingNFT(drawingId, transactionHash);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating NFT hash:", error);
      res.status(500).json({ error: "Failed to update NFT hash" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
