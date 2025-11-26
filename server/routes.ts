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
