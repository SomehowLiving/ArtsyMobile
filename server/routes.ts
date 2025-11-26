import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // Matching endpoint
  app.post("/api/matching/join", async (req, res) => {
    try {
      const { userId, roomId, matchingScore } = req.body;
      
      // TODO: Implement Redis-based matching queue
      // For now, return a mock session
      res.json({
        sessionId: Date.now(),
        matched: false,
        queuePosition: 1,
      });
    } catch (error) {
      res.status(500).json({ error: "Matching failed" });
    }
  });

  // Get session info
  app.get("/api/session/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      
      // TODO: Get from Redis
      res.json({
        sessionId,
        user1: "0x...",
        user2: "0x...",
        roomId: "work-stress",
        startedAt: Date.now(),
      });
    } catch (error) {
      res.status(500).json({ error: "Session not found" });
    }
  });

  // Upload canvas to IPFS
  app.post("/api/ipfs/upload", async (req, res) => {
    try {
      const { canvasData } = req.body;
      
      // TODO: Implement Pinata upload
      // For now return mock CID
      res.json({
        cid: "QmExample123...",
        url: `ipfs://QmExample123...`,
      });
    } catch (error) {
      res.status(500).json({ error: "Upload failed" });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
