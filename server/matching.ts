
import Redis from "ioredis";
import { log } from "./app";

const redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379");

interface QueueEntry {
  userId: string;
  roomId: string;
  matchingScore: number;
  joinedAt: number;
}

interface Session {
  sessionId: number;
  user1: string;
  user2: string;
  roomId: string;
  startedAt: number;
}

export class MatchingService {
  // Add user to matching queue
  async joinQueue(
    userId: string,
    roomId: string,
    matchingScore: number
  ): Promise<{ sessionId?: number; matched: boolean; queuePosition: number }> {
    const queueKey = `queue:${roomId}`;
    
    // Check if user already in queue
    const existingEntry = await redis.get(`user:${userId}:queue`);
    if (existingEntry) {
      const position = await this.getQueuePosition(userId, roomId);
      return { matched: false, queuePosition: position };
    }

    // Get queue members
    const queueMembers = await redis.zrange(queueKey, 0, -1);
    
    // Try to find a match
    for (const member of queueMembers) {
      const entry: QueueEntry = JSON.parse(member);
      
      // Don't match with self
      if (entry.userId === userId) continue;
      
      // Score-based matching (within 20% range)
      const scoreDiff = Math.abs(entry.matchingScore - matchingScore);
      const avgScore = (entry.matchingScore + matchingScore) / 2;
      
      if (scoreDiff <= avgScore * 0.2) {
        // Found a match!
        const sessionId = Date.now();
        
        // Remove matched user from queue
        await redis.zrem(queueKey, member);
        await redis.del(`user:${entry.userId}:queue`);
        
        // Create session
        const session: Session = {
          sessionId,
          user1: entry.userId,
          user2: userId,
          roomId,
          startedAt: Date.now(),
        };
        
        await redis.setex(
          `session:${sessionId}`,
          3600, // 1 hour TTL
          JSON.stringify(session)
        );
        
        log(`Matched ${userId} with ${entry.userId} in ${roomId}`, "matching");
        
        return { sessionId, matched: true, queuePosition: 0 };
      }
    }
    
    // No match found, add to queue
    const entry: QueueEntry = {
      userId,
      roomId,
      matchingScore,
      joinedAt: Date.now(),
    };
    
    await redis.zadd(queueKey, matchingScore, JSON.stringify(entry));
    await redis.setex(`user:${userId}:queue`, 300, roomId); // 5 min TTL
    
    const position = await this.getQueuePosition(userId, roomId);
    log(`User ${userId} joined queue for ${roomId}, position: ${position}`, "matching");
    
    return { matched: false, queuePosition: position };
  }

  // Leave queue
  async leaveQueue(userId: string): Promise<void> {
    const roomId = await redis.get(`user:${userId}:queue`);
    if (!roomId) return;
    
    const queueKey = `queue:${roomId}`;
    const members = await redis.zrange(queueKey, 0, -1);
    
    for (const member of members) {
      const entry: QueueEntry = JSON.parse(member);
      if (entry.userId === userId) {
        await redis.zrem(queueKey, member);
        await redis.del(`user:${userId}:queue`);
        break;
      }
    }
  }

  // Get queue position
  async getQueuePosition(userId: string, roomId: string): Promise<number> {
    const queueKey = `queue:${roomId}`;
    const members = await redis.zrange(queueKey, 0, -1);
    
    for (let i = 0; i < members.length; i++) {
      const entry: QueueEntry = JSON.parse(members[i]);
      if (entry.userId === userId) {
        return i + 1;
      }
    }
    
    return 0;
  }

  // Get session
  async getSession(sessionId: number): Promise<Session | null> {
    const data = await redis.get(`session:${sessionId}`);
    return data ? JSON.parse(data) : null;
  }

  // Clean up old queue entries (call periodically)
  async cleanupQueues(): Promise<void> {
    const pattern = "queue:*";
    const keys = await redis.keys(pattern);
    const now = Date.now();
    
    for (const key of keys) {
      const members = await redis.zrange(key, 0, -1);
      
      for (const member of members) {
        const entry: QueueEntry = JSON.parse(member);
        
        // Remove entries older than 5 minutes
        if (now - entry.joinedAt > 300000) {
          await redis.zrem(key, member);
          await redis.del(`user:${entry.userId}:queue`);
        }
      }
    }
  }
}

export const matchingService = new MatchingService();

// Cleanup job every minute
setInterval(() => {
  matchingService.cleanupQueues().catch(console.error);
}, 60000);
