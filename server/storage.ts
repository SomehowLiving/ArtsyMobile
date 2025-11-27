import {
  type User,
  type InsertUser,
  type RoomSession,
  type ScribbleDrawing,
  type InsertScribbleDrawing,
  roomSessions,
  scribbleDrawings,
} from "@shared/schema";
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
  // Drawing methods
  saveDrawing(drawing: InsertScribbleDrawing): Promise<ScribbleDrawing>;
  getDrawingsByRoom(roomId: string): Promise<ScribbleDrawing[]>;
  updateDrawingIPFS(drawingId: string, ipfsHash: string): Promise<void>;
  updateDrawingNFT(drawingId: string, transactionHash: string): Promise<void>;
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
    // Delete any existing session with this socket ID first to avoid duplicates
    await db.delete(roomSessions).where(eq(roomSessions.socketId, socketId)).catch(() => {});
    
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

  async saveDrawing(drawing: InsertScribbleDrawing): Promise<ScribbleDrawing> {
    const result = await db.insert(scribbleDrawings).values(drawing).returning();
    return result[0];
  }

  async getDrawingsByRoom(roomId: string): Promise<ScribbleDrawing[]> {
    return db.select().from(scribbleDrawings).where(eq(scribbleDrawings.roomId, roomId));
  }

  async updateDrawingIPFS(drawingId: string, ipfsHash: string): Promise<void> {
    await db.update(scribbleDrawings).set({ ipfsHash }).where(eq(scribbleDrawings.id, drawingId));
  }

  async updateDrawingNFT(drawingId: string, transactionHash: string): Promise<void> {
    await db
      .update(scribbleDrawings)
      .set({ nftTransactionHash: transactionHash })
      .where(eq(scribbleDrawings.id, drawingId));
  }
}

export const storage = new DrizzleStorage();
