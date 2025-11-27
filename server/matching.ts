import { log } from "./app";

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

// In-memory storage for matching queues and sessions
const queues = new Map<string, QueueEntry[]>();
const sessions = new Map<number, Session>();
const userQueues = new Map<string, string>();

export class MatchingService {
  // Add user to matching queue
  async joinQueue(
    userId: string,
    roomId: string,
    matchingScore: number
  ): Promise<{ sessionId?: number; matched: boolean; queuePosition: number }> {
    const queueKey = `queue:${roomId}`;
    
    // Check if user already in queue
    if (userQueues.has(userId)) {
      const position = await this.getQueuePosition(userId, roomId);
      return { matched: false, queuePosition: position };
    }

    // Get queue members
    const queue = queues.get(queueKey) || [];
    
    // Try to find a match
    for (let i = 0; i < queue.length; i++) {
      const entry = queue[i];
      
      // Don't match with self
      if (entry.userId === userId) continue;
      
      // Score-based matching (within 20% range)
      const scoreDiff = Math.abs(entry.matchingScore - matchingScore);
      const avgScore = (entry.matchingScore + matchingScore) / 2;
      
      if (scoreDiff <= avgScore * 0.2) {
        // Found a match!
        const sessionId = Date.now();
        
        // Remove matched user from queue
        queue.splice(i, 1);
        userQueues.delete(entry.userId);
        
        // Create session
        const session: Session = {
          sessionId,
          user1: entry.userId,
          user2: userId,
          roomId,
          startedAt: Date.now(),
        };
        
        sessions.set(sessionId, session);
        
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
    
    queue.push(entry);
    queues.set(queueKey, queue);
    userQueues.set(userId, roomId);
    
    const position = await this.getQueuePosition(userId, roomId);
    log(`User ${userId} joined queue for ${roomId}, position: ${position}`, "matching");
    
    return { matched: false, queuePosition: position };
  }

  // Leave queue
  async leaveQueue(userId: string): Promise<void> {
    const roomId = userQueues.get(userId);
    if (!roomId) return;
    
    const queueKey = `queue:${roomId}`;
    const queue = queues.get(queueKey) || [];
    
    const index = queue.findIndex(entry => entry.userId === userId);
    if (index !== -1) {
      queue.splice(index, 1);
      userQueues.delete(userId);
    }
  }

  // Get queue position
  async getQueuePosition(userId: string, roomId: string): Promise<number> {
    const queueKey = `queue:${roomId}`;
    const queue = queues.get(queueKey) || [];
    
    for (let i = 0; i < queue.length; i++) {
      if (queue[i].userId === userId) {
        return i + 1;
      }
    }
    
    return 0;
  }

  // Get session
  async getSession(sessionId: number): Promise<Session | null> {
    return sessions.get(sessionId) || null;
  }

  // Clean up old queue entries
  async cleanupQueues(): Promise<void> {
    const now = Date.now();
    
    const entriesToDelete: string[] = [];
    
    queues.forEach((queue, key) => {
      const filteredQueue = queue.filter((entry: QueueEntry) => {
        // Remove entries older than 5 minutes
        if (now - entry.joinedAt > 300000) {
          userQueues.delete(entry.userId);
          return false;
        }
        return true;
      });
      
      if (filteredQueue.length === 0) {
        entriesToDelete.push(key);
      } else {
        queues.set(key, filteredQueue);
      }
    });
    
    entriesToDelete.forEach(key => queues.delete(key));
  }
}

export const matchingService = new MatchingService();

// Cleanup job every minute
setInterval(() => {
  matchingService.cleanupQueues().catch(console.error);
}, 60000);
