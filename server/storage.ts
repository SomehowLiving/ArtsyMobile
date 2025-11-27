import { type User, type InsertUser, type RoomSession, roomSessions } from "@shared/schema";
import { eq } from "drizzle-orm";
import { db } from "./db";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  // Room session methods
  joinRoom(socketId: string, address: string, nickname: string, roomId: string): Promise<RoomSession>;
  leaveRoom(socketId: string): Promise<void>;
  getRoomUsers(roomId: string): Promise<RoomSession[]>;
  getAllRoomUsers(): Promise<Record<string, RoomSession[]>>;
}

export class DrizzleStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    return undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    throw new Error("Not implemented");
  }

  async joinRoom(socketId: string, address: string, nickname: string, roomId: string): Promise<RoomSession> {
    const session = await db.insert(roomSessions).values({
      socketId,
      address,
      nickname,
      roomId,
    }).returning();
    return session[0];
  }

  async leaveRoom(socketId: string): Promise<void> {
    await db.delete(roomSessions).where(eq(roomSessions.socketId, socketId));
  }

  async getRoomUsers(roomId: string): Promise<RoomSession[]> {
    return db.select().from(roomSessions).where(eq(roomSessions.roomId, roomId));
  }

  async getAllRoomUsers(): Promise<Record<string, RoomSession[]>> {
    const allUsers = await db.select().from(roomSessions);
    const grouped: Record<string, RoomSession[]> = {};
    
    for (const user of allUsers) {
      if (!grouped[user.roomId]) {
        grouped[user.roomId] = [];
      }
      grouped[user.roomId].push(user);
    }
    
    return grouped;
  }
}

export const storage = new DrizzleStorage();
