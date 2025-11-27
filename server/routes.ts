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
      const jwt = process.env.IPFS_JWT;

      if (!apiKey || !apiSecret || !jwt) {
        console.error("Missing IPFS credentials");
        return res.status(500).json({ error: "IPFS not configured" });
      }

      // Convert base64 canvas data to buffer
      const base64Data = canvasData.replace(/^data:image\/png;base64,/, "");
      const buffer = Buffer.from(base64Data, "base64");

      // Create FormData for Pinata
      const formData = new FormData();
      const file = new File([buffer], "scribble.png", { type: "image/png" });
      formData.append("file", file);
      formData.append("pinataMetadata", JSON.stringify({
        name: "Empath Haven Scribble",
        keyvalues: {
          app: "empath-haven",
          type: "scribble",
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

  const httpServer = createServer(app);

  return httpServer;
}
